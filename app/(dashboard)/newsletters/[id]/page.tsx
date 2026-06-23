'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/shared/status-badge'
import { NewsletterPreview } from '@/components/newsletters/newsletter-preview'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import type { Newsletter } from '@/types/database'

export default function NewsletterDetailPage() {
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [newsletter, setNewsletter] = useState<Newsletter | null>(null)
  const [loading, setLoading] = useState(true)

  // Test email dialog state
  const [testOpen, setTestOpen] = useState(false)
  const [testEmail, setTestEmail] = useState('')
  const [testSenderEmail, setTestSenderEmail] = useState('')
  const [testSenderName, setTestSenderName] = useState('AI Newsletter')
  const [sendingTest, setSendingTest] = useState(false)

  // Campaign send dialog state
  const [campaignOpen, setCampaignOpen] = useState(false)
  const [listId, setListId] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [senderName, setSenderName] = useState('')
  const [sendingCampaign, setSendingCampaign] = useState(false)

  useEffect(() => {
    async function fetchNewsletter() {
      setLoading(true)
      const { data } = await supabase
        .from('newsletters')
        .select('*')
        .eq('id', id)
        .single()
      setNewsletter(data ?? null)
      setLoading(false)
    }
    if (id) fetchNewsletter()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function handleSendTest() {
    if (!testEmail) { toast.error('Email requis'); return }
    if (!newsletter) return
    setSendingTest(true)
    try {
      const res = await fetch('/api/newsletters/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newsletter_id: newsletter.id,
          test_email: testEmail,
          sender_email: testSenderEmail || undefined,
          sender_name: testSenderName || undefined,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Email de test envoyé !')
        setTestOpen(false)
        setTestEmail('')
      } else {
        toast.error(data.error ?? 'Erreur envoi test')
      }
    } finally {
      setSendingTest(false)
    }
  }

  async function handleSendCampaign() {
    if (!listId || !senderEmail || !senderName) {
      toast.error('Tous les champs sont requis')
      return
    }
    if (!newsletter) return
    setSendingCampaign(true)
    try {
      const res = await fetch('/api/newsletters/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          newsletter_id: newsletter.id,
          list_id: Number(listId),
          sender_email: senderEmail,
          sender_name: senderName,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Campagne envoyée !')
        setCampaignOpen(false)
        // Refresh newsletter to show updated status
        const { data: updated } = await supabase
          .from('newsletters')
          .select('*')
          .eq('id', newsletter.id)
          .single()
        if (updated) setNewsletter(updated)
      } else {
        toast.error(data.error ?? 'Erreur envoi campagne')
      }
    } finally {
      setSendingCampaign(false)
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Newsletter" />
        <div className="p-6">
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!newsletter) {
    return (
      <div>
        <PageHeader title="Newsletter introuvable" />
        <div className="p-6">
          <p className="text-muted-foreground">Cette newsletter n&apos;existe pas.</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={newsletter.title}
        action={
          <div className="flex gap-2">
            {/* Send test dialog */}
            <Dialog open={testOpen} onOpenChange={setTestOpen}>
              <DialogTrigger render={<Button size="sm" variant="outline" />}>
                Envoyer test
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Envoyer un email de test</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-2">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Email expéditeur (vérifié dans Brevo)</label>
                    <Input
                      type="email"
                      placeholder="newsletter@votre-domaine.com"
                      value={testSenderEmail}
                      onChange={e => setTestSenderEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Nom expéditeur</label>
                    <Input
                      placeholder="AI Newsletter"
                      value={testSenderName}
                      onChange={e => setTestSenderName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Envoyer à (destinataire test)</label>
                    <Input
                      type="email"
                      placeholder="test@example.com"
                      value={testEmail}
                      onChange={e => setTestEmail(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleSendTest} disabled={sendingTest || !testEmail || !testSenderEmail}>
                    {sendingTest ? 'Envoi...' : 'Envoyer'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Send campaign dialog */}
            <Dialog open={campaignOpen} onOpenChange={setCampaignOpen}>
              <DialogTrigger render={<Button size="sm" />}>
                Envoyer la campagne
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Envoyer la campagne</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-2">
                  <div>
                    <label className="text-sm font-medium mb-1 block">ID de la liste Brevo</label>
                    <Input
                      type="number"
                      placeholder="Ex: 3"
                      value={listId}
                      onChange={e => setListId(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Email expéditeur</label>
                    <Input
                      type="email"
                      placeholder="newsletter@example.com"
                      value={senderEmail}
                      onChange={e => setSenderEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Nom expéditeur</label>
                    <Input
                      placeholder="AI Newsletter"
                      value={senderName}
                      onChange={e => setSenderName(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={handleSendCampaign}
                    disabled={sendingCampaign || !listId || !senderEmail || !senderName}
                  >
                    {sendingCampaign ? 'Envoi...' : 'Envoyer la campagne'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <div className="p-6 flex flex-col gap-4">
        {/* Status + metadata */}
        <div className="flex items-center gap-3">
          <StatusBadge status={newsletter.status} />
          {newsletter.sent_at && (
            <span className="text-sm text-muted-foreground">
              Envoyée le {new Date(newsletter.sent_at).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>

        {/* Subject + preheader */}
        <div className="rounded-lg border p-4 flex flex-col gap-2 bg-muted/30">
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Sujet
            </span>
            <p className="text-sm mt-0.5">{newsletter.subject ?? '—'}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Préheader
            </span>
            <p className="text-sm mt-0.5">{newsletter.preheader ?? '—'}</p>
          </div>
        </div>

        {/* Tabs: preview / HTML / text */}
        <Tabs defaultValue="preview">
          <TabsList>
            <TabsTrigger value="preview">Aperçu</TabsTrigger>
            <TabsTrigger value="html">HTML</TabsTrigger>
            <TabsTrigger value="text">Texte</TabsTrigger>
          </TabsList>

          <TabsContent value="preview" className="mt-3">
            {newsletter.html_body ? (
              <NewsletterPreview html={newsletter.html_body} />
            ) : (
              <p className="text-muted-foreground text-sm">Aucun contenu HTML disponible.</p>
            )}
          </TabsContent>

          <TabsContent value="html" className="mt-3">
            <Textarea
              readOnly
              value={newsletter.html_body ?? ''}
              className="font-mono text-xs min-h-96 resize-y"
            />
          </TabsContent>

          <TabsContent value="text" className="mt-3">
            <Textarea
              readOnly
              value={newsletter.text_body ?? ''}
              className="text-sm min-h-96 resize-y"
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
