import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'

const createSourceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
  scrape_frequency: z.enum(['daily', 'weekly', 'monthly']).optional().default('weekly'),
})

export async function GET() {
  const supabase = await createServiceClient()
  const { data, error } = await supabase
    .from('sources')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = createSourceSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = await createServiceClient()
  const { data, error } = await supabase
    .from('sources')
    .insert(parsed.data)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
