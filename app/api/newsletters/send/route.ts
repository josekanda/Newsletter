import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { sendCampaign } from '@/lib/brevo'

const sendSchema = z.object({
  newsletter_id: z.string().uuid(),
  list_id: z.number().int().positive(),
  sender_email: z.string().email(),
  sender_name: z.string().min(1),
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  const parsed = sendSchema.safeParse(body)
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
    const campaign = await sendCampaign({
      name: newsletter.title,
      subject: newsletter.subject ?? newsletter.title,
      htmlContent: newsletter.html_body ?? '',
      listIds: [parsed.data.list_id],
      senderEmail: parsed.data.sender_email,
      senderName: parsed.data.sender_name,
    })

    await supabase.from('email_logs').insert({
      newsletter_id: newsletter.id,
      brevo_message_id: String(campaign.id),
      recipient_count: 0,
    })

    await supabase
      .from('newsletters')
      .update({ status: 'sent', sent_at: new Date().toISOString() })
      .eq('id', newsletter.id)

    return NextResponse.json({ success: true, campaign_id: campaign.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inconnue'
    await supabase.from('email_logs').insert({
      newsletter_id: newsletter.id,
      error_message: message,
    })
    await supabase.from('newsletters').update({ status: 'error' }).eq('id', newsletter.id)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
