import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { generateNewsletter } from '@/lib/anthropic'

const generateSchema = z.object({
  article_ids: z.array(z.string().uuid()).min(1).max(10),
  title: z.string().min(1),
  brand_voice: z.object({
    tone: z.string().default('professionnel et clair'),
    audience: z.string().default('professionnels B2B'),
    language: z.string().default('français'),
  }).optional().default({ tone: 'professionnel et clair', audience: 'professionnels B2B', language: 'français' }),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = generateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = await createServiceClient()
  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, url, summary, raw_content')
    .in('id', parsed.data.article_ids)

  if (!articles?.length) {
    return NextResponse.json({ error: 'Articles non trouvés' }, { status: 404 })
  }

  const content = await generateNewsletter(articles, parsed.data.brand_voice)

  const { data: newsletter, error } = await supabase
    .from('newsletters')
    .insert({
      title: parsed.data.title,
      subject: content.subject,
      preheader: content.preheader,
      html_body: content.html_body,
      text_body: content.text_body,
      status: 'draft',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await supabase.from('newsletter_articles').insert(
    parsed.data.article_ids.map((article_id, i) => ({
      newsletter_id: newsletter.id,
      article_id,
      order_index: i,
    }))
  )

  return NextResponse.json(newsletter, { status: 201 })
}
