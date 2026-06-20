const BREVO_BASE = 'https://api.brevo.com/v3'

async function brevoFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BREVO_BASE}${path}`, {
    ...options,
    headers: {
      'api-key': process.env.BREVO_API_KEY!,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Brevo ${res.status}: ${text}`)
  }
  return res.json()
}

export async function sendTestEmail(params: {
  to: string
  subject: string
  htmlContent: string
  textContent: string
}) {
  return brevoFetch('/smtp/email', {
    method: 'POST',
    body: JSON.stringify({
      sender: { name: 'AI Newsletter', email: params.to },
      to: [{ email: params.to }],
      subject: params.subject,
      htmlContent: params.htmlContent,
      textContent: params.textContent,
    }),
  })
}

export async function sendCampaign(params: {
  name: string
  subject: string
  htmlContent: string
  listIds: number[]
  senderEmail: string
  senderName: string
}) {
  const campaign = await brevoFetch('/emailCampaigns', {
    method: 'POST',
    body: JSON.stringify({
      name: params.name,
      subject: params.subject,
      sender: { name: params.senderName, email: params.senderEmail },
      type: 'classic',
      htmlContent: params.htmlContent,
      recipients: { listIds: params.listIds },
      scheduledAt: new Date(Date.now() + 60000).toISOString(),
    }),
  })
  await brevoFetch(`/emailCampaigns/${campaign.id}/sendNow`, { method: 'POST' })
  return campaign
}

export async function getLists() {
  return brevoFetch('/contacts/lists?limit=50')
}
