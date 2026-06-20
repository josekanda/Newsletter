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
  ])

  const scores = (scoreData ?? []).map(r => r.final_score as number)
  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  const kpis: DashboardKpis = {
    total_articles: totalArticles ?? 0,
    scored_articles: scoredArticles ?? 0,
    avg_score: avgScore,
    total_newsletters: totalNewsletters ?? 0,
    sent_newsletters: sentNewsletters ?? 0,
    total_contacts: totalContacts ?? 0,
    recent_errors: recentErrors ?? 0,
  }

  return NextResponse.json(kpis)
}
