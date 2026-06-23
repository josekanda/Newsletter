import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { sendTestEmail } from '@/lib/brevo'

const sendTestSchema = z.object({
  newsletter_id: z.string().uuid(),
  test_email: z.string().email(),
  sender_email: z.string().email().optional(),
  sender_name: z.string().optional(),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = sendTestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const supabase = await createServiceClient()
  const { data: newsletter } = await supabase
    .from('newsletters')
    .select('*')
    .eq('id', parsed.data.newsletter_id)
    .single()

  if (!newsletter) return NextResponse.json({ error: 'Newsletter non trouvée' }, { status: 404 })

  try {
    await sendTestEmail({
      to: parsed.data.test_email,
      subject: `[TEST] ${newsletter.subject ?? newsletter.title}`,
      htmlContent: newsletter.html_body ?? '',
      textContent: newsletter.text_body ?? '',
      senderEmail: parsed.data.sender_email,
      senderName: parsed.data.sender_name,
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inconnue'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
