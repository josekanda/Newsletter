'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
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
import type { Tag } from '@/types/database'
import { PlusIcon, Trash2Icon } from 'lucide-react'

const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  async function fetchTags() {
    setLoading(true)
    const { data } = await supabase
      .from('tags')
      .select('*')
      .order('name', { ascending: true })
    setTags(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchTags() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function handleCreate() {
    if (!name.trim()) { toast.error('Nom requis'); return }
    setSaving(true)
    const { error } = await supabase.from('tags').insert({ name: name.trim(), color })
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Tag créé')
      setOpen(false)
      setName('')
      setColor(COLORS[0])
      fetchTags()
    }
    setSaving(false)
  }

  async function handleDelete(id: string, tagName: string) {
    const { error } = await supabase.from('tags').delete().eq('id', id)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success(`Tag "${tagName}" supprimé`)
      setTags(prev => prev.filter(t => t.id !== id))
    }
  }

  return (
    <div>
      <PageHeader
        title="Tags"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              <PlusIcon data-icon="inline-start" />
              Nouveau tag
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Créer un tag</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-4 py-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Nom</label>
                  <Input
                    placeholder="Ex: Intelligence Artificielle"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleCreate()}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Couleur</label>
                  <div className="flex gap-2">
                    {COLORS.map(c => (
                      <button
                        key={c}
                        type="button"
                        className="size-7 rounded-full border-2 transition-transform hover:scale-110"
                        style={{
                          backgroundColor: c,
                          borderColor: color === c ? 'currentColor' : 'transparent',
                        }}
                        onClick={() => setColor(c)}
                        aria-label={c}
                      />
                    ))}
                  </div>
                </div>
                {name && (
                  <div>
                    <label className="text-sm font-medium mb-1 block">Aperçu</label>
                    <Badge style={{ backgroundColor: color, color: '#fff' }}>{name}</Badge>
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={saving || !name.trim()}>
                  {saving ? 'Création...' : 'Créer'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-6">
        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ) : tags.length === 0 ? (
          <p className="text-muted-foreground">Aucun tag. Créez-en un pour organiser vos contenus.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tag</TableHead>
                <TableHead>Couleur</TableHead>
                <TableHead>Créé le</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tags.map(tag => (
                <TableRow key={tag.id}>
                  <TableCell>
                    <Badge style={{ backgroundColor: tag.color, color: '#fff' }}>
                      {tag.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground font-mono">
                    {tag.color}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(tag.created_at).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(tag.id, tag.name)}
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
