import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'

const createArticleSchema = z.object({
  title: z.string().min(1),
  url: z.string().url(),
  source_id: z.string().uuid().optional().nullable(),
  raw_content: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createArticleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const supabase = await createServiceClient()
  const { data, error } = await supabase
    .from('articles')
    .insert({ ...parsed.data, status: 'pending' })
    .select()
    .single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
