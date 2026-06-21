import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { scoreArticle } from '@/lib/anthropic'

const scoreSchema = z.object({
  article_ids: z.array(z.string().uuid()).min(1),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = scoreSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = await createServiceClient()
  const { data: articles, error } = await supabase
    .from('articles')
    .select('id, title, raw_content, published_at')
    .in('id', parsed.data.article_ids)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const results = { scored: 0, errors: 0 }

  for (const article of articles ?? []) {
    try {
      const score = await scoreArticle(
        article.title,
        article.raw_content ?? '',
        article.published_at
      )

      await supabase.from('article_scores').upsert({
        article_id: article.id,
        ...score,
      })

      await supabase
        .from('articles')
        .update({ status: 'scored' })
        .eq('id', article.id)

      results.scored++
    } catch (err) {
      console.error(`Erreur scoring article ${article.id}:`, err)
      await supabase.from('articles').update({ status: 'error' }).eq('id', article.id)
      results.errors++
    }
  }

  return NextResponse.json({ success: true, ...results })
}
