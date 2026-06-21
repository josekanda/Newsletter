'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { ScoreBadge } from '@/components/articles/score-badge'
import { StatusBadge } from '@/components/shared/status-badge'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { PlusIcon, Trash2Icon } from 'lucide-react'
import type { ArticleWithScore, Source } from '@/types/database'

export default function ArticlesPage() {
  const [articles, setArticles] = useState<ArticleWithScore[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [selectedSource, setSelectedSource] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [scraping, setScraping] = useState(false)
  const [scoring, setScoring] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Add article dialog
  const [addOpen, setAddOpen] = useState(false)
  const [addForm, setAddForm] = useState({ title: '', url: '', source_id: '', raw_content: '' })
  const [adding, setAdding] = useState(false)

  const supabase = createClient()

  async function fetchArticles() {
    setLoading(true)
    let query = supabase
      .from('articles')
      .select('*, article_scores(*), sources(label, url)')
      .order('created_at', { ascending: false })
      .limit(100)

    if (selectedSource !== 'all') {
      query = query.eq('source_id', selectedSource)
    }

    const { data, error } = await query
    if (!error) setArticles((data ?? []) as ArticleWithScore[])
    setLoading(false)
  }

  async function fetchSources() {
    const { data } = await supabase.from('sources').select('*').eq('active', true)
    setSources(data ?? [])
  }

  useEffect(() => {
    fetchSources()
    fetchArticles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSource])

  async function handleScrapeAll() {
    if (!sources.length) { toast.error('Aucune source active'); return }
    setScraping(true)
    const res = await fetch('/api/scrape/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_ids: sources.map(s => s.id) }),
    })
    const data = await res.json()
    if (res.ok) {
      toast.success(`${data.scraped} article(s) récupéré(s), ${data.duplicates} doublon(s)`)
      fetchArticles()
    } else {
      toast.error(data.error ?? 'Erreur scraping')
    }
    setScraping(false)
  }

  async function handleScoreSelected() {
    if (!selectedIds.size) { toast.error('Sélectionnez des articles'); return }
    setScoring(true)
    const res = await fetch('/api/articles/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ article_ids: Array.from(selectedIds) }),
    })
    const data = await res.json()
    if (res.ok) {
      toast.success(`${data.scored} article(s) scoré(s)`)
      setSelectedIds(new Set())
      fetchArticles()
    } else {
      toast.error(data.error ?? 'Erreur scoring')
    }
    setScoring(false)
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    const res = await fetch(`/api/articles/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Article supprimé')
      setArticles(prev => prev.filter(a => a.id !== id))
      setSelectedIds(prev => { const n = new Set(prev); n.delete(id); return n })
    } else {
      toast.error('Erreur suppression')
    }
    setDeletingId(null)
  }

  async function handleAddArticle() {
    if (!addForm.title || !addForm.url) { toast.error('Titre et URL requis'); return }
    setAdding(true)
    const res = await fetch('/api/articles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: addForm.title,
        url: addForm.url,
        source_id: addForm.source_id || null,
        raw_content: addForm.raw_content || undefined,
      }),
    })
    const data = await res.json()
    if (res.ok) {
      toast.success('Article ajouté')
      setAddOpen(false)
      setAddForm({ title: '', url: '', source_id: '', raw_content: '' })
      fetchArticles()
    } else {
      toast.error(data.error ?? 'Erreur ajout')
    }
    setAdding(false)
  }

  function toggleSelect(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div>
      <PageHeader
        title="Articles"
        action={
          <div className="flex gap-2">
            {selectedIds.size > 0 && (
              <Button size="sm" variant="outline" onClick={handleScoreSelected} disabled={scoring}>
                {scoring ? 'Scoring...' : `Scorer (${selectedIds.size})`}
              </Button>
            )}
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger render={<Button size="sm" variant="outline" />}>
                <PlusIcon data-icon="inline-start" />
                Ajouter
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Ajouter un article</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-2">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Titre *</label>
                    <Input
                      placeholder="Titre de l'article"
                      value={addForm.title}
                      onChange={e => setAddForm(f => ({ ...f, title: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">URL *</label>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={addForm.url}
                      onChange={e => setAddForm(f => ({ ...f, url: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Source (optionnel)</label>
                    <Select value={addForm.source_id} onValueChange={v => setAddForm(f => ({ ...f, source_id: v ?? '' }))}>
                      <SelectTrigger><SelectValue placeholder="Aucune source" /></SelectTrigger>
                      <SelectContent>
                        {sources.map(s => (
                          <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Contenu (optionnel)</label>
                    <textarea
                      className="w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm min-h-24 resize-y outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                      placeholder="Collez ici le contenu de l'article..."
                      value={addForm.raw_content}
                      onChange={e => setAddForm(f => ({ ...f, raw_content: e.target.value }))}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleAddArticle} disabled={adding || !addForm.title || !addForm.url}>
                    {adding ? 'Ajout...' : 'Ajouter'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button size="sm" onClick={handleScrapeAll} disabled={scraping}>
              {scraping ? 'Scraping...' : 'Lancer un scraping'}
            </Button>
          </div>
        }
      />
      <div className="p-6">
        <div className="flex gap-4 mb-4">
          <Select value={selectedSource} onValueChange={(v) => setSelectedSource(v ?? 'all')}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Toutes les sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les sources</SelectItem>
              {sources.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {loading ? (
          <p className="text-muted-foreground">Chargement...</p>
        ) : articles.length === 0 ? (
          <p className="text-muted-foreground">Aucun article. Lancez un scraping ou ajoutez-en un manuellement.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Titre</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles.map(article => (
                <TableRow
                  key={article.id}
                  className={selectedIds.has(article.id) ? 'bg-muted/50' : undefined}
                >
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedIds.has(article.id)}
                      onChange={() => toggleSelect(article.id)}
                    />
                  </TableCell>
                  <TableCell
                    className="font-medium max-w-xs truncate cursor-pointer"
                    onClick={() => toggleSelect(article.id)}
                  >
                    {article.title}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.sources?.label ?? '—'}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {article.published_at
                      ? new Date(article.published_at).toLocaleDateString('fr-FR')
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={article.status} />
                  </TableCell>
                  <TableCell>
                    {article.article_scores
                      ? <ScoreBadge score={article.article_scores.final_score} />
                      : <span className="text-muted-foreground text-sm">—</span>}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      disabled={deletingId === article.id}
                      onClick={() => handleDelete(article.id)}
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
