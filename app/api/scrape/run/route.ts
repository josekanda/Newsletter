import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { scrapeUrl } from '@/lib/apify'

const scrapeSchema = z.object({
  source_ids: z.array(z.string().uuid()).min(1),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = scrapeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = await createServiceClient()

  const { data: sources, error: sourcesError } = await supabase
    .from('sources')
    .select('*')
    .in('id', parsed.data.source_ids)
    .eq('active', true)

  if (sourcesError) return NextResponse.json({ error: sourcesError.message }, { status: 500 })
  if (!sources?.length) return NextResponse.json({ error: 'Aucune source active trouvée' }, { status: 404 })

  const results = { scraped: 0, duplicates: 0, errors: 0 }

  for (const source of sources) {
    try {
      const articles = await scrapeUrl(source.url)

      for (const article of articles) {
        const { error: insertError } = await supabase
          .from('articles')
          .insert({
            source_id: source.id,
            title: article.title,
            url: article.url,
            author: article.author,
            published_at: article.published_at,
            raw_content: article.content,
            image_url: article.image_url,
            status: article.content ? 'pending' : 'needs_review',
          })

        if (insertError) {
          if (insertError.code === '23505') {
            results.duplicates++
          } else {
            results.errors++
          }
        } else {
          results.scraped++
        }
      }

      await supabase
        .from('sources')
        .update({ last_scraped_at: new Date().toISOString() })
        .eq('id', source.id)

    } catch (err) {
      results.errors++
      console.error(`Erreur scraping ${source.url}:`, err)
    }
  }

  return NextResponse.json({ success: true, ...results })
}
