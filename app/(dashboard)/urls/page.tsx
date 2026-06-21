'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { Plus, Trash2Icon } from 'lucide-react'
import type { Source } from '@/types/database'

export default function UrlsPage() {
  const [sources, setSources] = useState<Source[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ label: '', url: '', category: '', scrape_frequency: 'weekly' })
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function fetchSources() {
    const res = await fetch('/api/sources')
    if (res.ok) {
      setSources(await res.json())
    } else {
      const data = await res.json().catch(() => ({}))
      toast.error(`Erreur chargement sources : ${data.error ?? res.status}`)
    }
    setLoading(false)
  }

  useEffect(() => { fetchSources() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast.error(`Erreur : ${data.error ?? res.status}`)
      return
    }
    toast.success('Source ajoutée avec succès')
    setOpen(false)
    setForm({ label: '', url: '', category: '', scrape_frequency: 'weekly' })
    fetchSources()
  }

  async function handleDelete(id: string, label: string) {
    setDeletingId(id)
    const res = await fetch(`/api/sources/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success(`Source "${label}" supprimée`)
      setSources(prev => prev.filter(s => s.id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      toast.error(`Erreur : ${data.error ?? res.status}`)
    }
    setDeletingId(null)
  }

  return (
    <div>
      <PageHeader
        title="Sources URL"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              <Plus data-icon="inline-start" />
              Ajouter une source
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nouvelle source</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
                <Input placeholder="Nom" value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))} required />
                <Input placeholder="URL" type="url" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} required />
                <Input placeholder="Catégorie (optionnel)" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
                <Select value={form.scrape_frequency} onValueChange={v => setForm(f => ({ ...f, scrape_frequency: v ?? 'weekly' }))}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Quotidien</SelectItem>
                    <SelectItem value="weekly">Hebdomadaire</SelectItem>
                    <SelectItem value="monthly">Mensuel</SelectItem>
                  </SelectContent>
                </Select>
                <DialogFooter showCloseButton>
                  <Button type="submit">Ajouter</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="p-6">
        {loading ? (
          <p className="text-muted-foreground">Chargement...</p>
        ) : sources.length === 0 ? (
          <p className="text-muted-foreground">Aucune source configurée.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>URL</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Fréquence</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Dernier scraping</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sources.map(source => (
                <TableRow key={source.id}>
                  <TableCell className="font-medium">{source.label}</TableCell>
                  <TableCell className="text-sm text-muted-foreground truncate max-w-48">{source.url}</TableCell>
                  <TableCell>{source.category ?? '—'}</TableCell>
                  <TableCell>{source.scrape_frequency}</TableCell>
                  <TableCell>
                    <Badge variant={source.active ? 'default' : 'secondary'}>
                      {source.active ? 'Actif' : 'Inactif'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {source.last_scraped_at
                      ? new Date(source.last_scraped_at).toLocaleDateString('fr-FR')
                      : 'Jamais'}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      disabled={deletingId === source.id}
                      onClick={() => handleDelete(source.id, source.label)}
                    >
                      <Trash2Icon />
                    </Button>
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
