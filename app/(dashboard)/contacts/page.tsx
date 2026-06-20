'use client'

import { useEffect, useRef, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import type { Contact } from '@/types/database'
import { UploadIcon } from 'lucide-react'

const CONSENT_LABELS: Record<Contact['consent_status'], string> = {
  pending: 'En attente',
  granted: 'Accordé',
  revoked: 'Révoqué',
}

const CONSENT_VARIANTS: Record<Contact['consent_status'], 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  granted: 'default',
  revoked: 'destructive',
}

function parseCSV(text: string): Array<{ email: string; first_name?: string; last_name?: string }> {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/^"|"$/g, ''))
  const emailIdx = headers.findIndex(h => h === 'email')
  const firstIdx = headers.findIndex(h => ['first_name', 'prenom', 'prénom'].includes(h))
  const lastIdx = headers.findIndex(h => ['last_name', 'nom'].includes(h))

  if (emailIdx === -1) return []

  return lines.slice(1).flatMap(line => {
    const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''))
    const email = cols[emailIdx]
    if (!email || !email.includes('@')) return []
    return [{
      email,
      first_name: firstIdx !== -1 ? cols[firstIdx] || undefined : undefined,
      last_name: lastIdx !== -1 ? cols[lastIdx] || undefined : undefined,
    }]
  })
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [importing, setImporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  async function fetchContacts() {
    setLoading(true)
    const { data } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })
    setContacts(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchContacts() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCSVImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setImporting(true)
    try {
      const text = await file.text()
      const rows = parseCSV(text)

      if (rows.length === 0) {
        toast.error('Aucun contact valide trouvé dans le fichier. Assurez-vous que le CSV contient une colonne "email".')
        return
      }

      const { data, error } = await supabase
        .from('contacts')
        .upsert(
          rows.map(r => ({
            email: r.email,
            first_name: r.first_name ?? null,
            last_name: r.last_name ?? null,
            tags: [],
            consent_status: 'pending' as const,
          })),
          { onConflict: 'email', ignoreDuplicates: true }
        )
        .select()

      if (error) {
        toast.error(`Erreur import : ${error.message}`)
      } else {
        toast.success(`${data?.length ?? rows.length} contact(s) importé(s)`)
        fetchContacts()
      }
    } catch {
      toast.error('Impossible de lire le fichier CSV')
    } finally {
      setImporting(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div>
      <PageHeader
        title="Contacts"
        action={
          <>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={handleCSVImport}
            />
            <Button
              size="sm"
              disabled={importing}
              onClick={() => fileRef.current?.click()}
            >
              <UploadIcon data-icon="inline-start" />
              {importing ? 'Import...' : 'Importer CSV'}
            </Button>
          </>
        }
      />

      <div className="p-6">
        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ) : contacts.length === 0 ? (
          <p className="text-muted-foreground">
            Aucun contact. Importez un fichier CSV avec une colonne &quot;email&quot;.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Prénom</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Consentement</TableHead>
                <TableHead>Tags</TableHead>
                <TableHead>Ajouté le</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map(contact => (
                <TableRow key={contact.id}>
                  <TableCell className="font-medium">{contact.email}</TableCell>
                  <TableCell className="text-muted-foreground">{contact.first_name ?? '—'}</TableCell>
                  <TableCell className="text-muted-foreground">{contact.last_name ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={CONSENT_VARIANTS[contact.consent_status]}>
                      {CONSENT_LABELS[contact.consent_status]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {contact.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {contact.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(contact.created_at).toLocaleDateString('fr-FR')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  )
}
