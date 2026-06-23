import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import type { DashboardKpis } from '@/types/database'

export async function GET() {
  const supabase = await createServiceClient()

  const [
    { count: totalArticles },
    { count: scoredArticles },
    { data: scoreData },
    { count: totalNewsletters },
    { count: sentNewsletters },
    { count: totalContacts },
    { count: recentErrors },
    { data: sourcesData },
    { data: articlesPerDay },
  ] = await Promise.all([
    supabase.from('articles').select('*', { count: 'exact', head: true }),
    supabase.from('articles').select('*', { count: 'exact', head: true }).eq('status', 'scored'),
    supabase.from('article_scores').select('final_score'),
    supabase.from('newsletters').select('*', { count: 'exact', head: true }),
    supabase.from('newsletters').select('*', { count: 'exact', head: true }).eq('status', 'sent'),
    supabase.from('contacts').select('*', { count: 'exact', head: true }),
    supabase
      .from('email_logs')
      .select('*', { count: 'exact', head: true })
      .not('error_message', 'is', null)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()),
    // Articles par source (top 6)
    supabase
      .from('articles')
      .select('source_id, sources(label)')
      .not('source_id', 'is', null)
      .limit(500),
    // Articles des 14 derniers jours
    supabase
      .from('articles')
      .select('created_at')
      .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: true }),
  ])

  const scores = (scoreData ?? []).map(r => r.final_score as number)
  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  // Score distribution
  const scoreDistribution = [
    { name: 'Excellent (70–100)', value: scores.filter(s => s >= 70).length, fill: '#c0392b' },
    { name: 'Moyen (40–69)', value: scores.filter(s => s >= 40 && s < 70).length, fill: '#e67e22' },
    { name: 'Faible (0–39)', value: scores.filter(s => s < 40).length, fill: '#7f8c8d' },
  ]

  // Articles par source
  const sourceCount: Record<string, { label: string; count: number }> = {}
  for (const row of (sourcesData ?? []) as any[]) {
    const id = row.source_id as string
    const label = (row.sources as any)?.label ?? 'Inconnu'
    if (!sourceCount[id]) sourceCount[id] = { label, count: 0 }
    sourceCount[id].count++
  }
  const articlesBySource = Object.values(sourceCount)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .map(s => ({ name: s.label.length > 14 ? s.label.slice(0, 14) + '…' : s.label, articles: s.count }))

  // Articles par jour (14j)
  const dayMap: Record<string, number> = {}
  const now = Date.now()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000)
    dayMap[d.toISOString().slice(0, 10)] = 0
  }
  for (const row of (articlesPerDay ?? [])) {
    const day = (row.created_at as string).slice(0, 10)
    if (day in dayMap) dayMap[day]++
  }
  const articlesTrend = Object.entries(dayMap).map(([date, count]) => ({
    date: date.slice(5),
    articles: count,
  }))

  const kpis: DashboardKpis = {
    total_articles: totalArticles ?? 0,
    scored_articles: scoredArticles ?? 0,
    avg_score: avgScore,
    total_newsletters: totalNewsletters ?? 0,
    sent_newsletters: sentNewsletters ?? 0,
    total_contacts: totalContacts ?? 0,
    recent_errors: recentErrors ?? 0,
    score_distribution: scoreDistribution,
    articles_by_source: articlesBySource,
    articles_trend: articlesTrend,
  }

  return NextResponse.json(kpis)
}
