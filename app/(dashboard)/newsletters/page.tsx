'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { StatusBadge } from '@/components/shared/status-badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import type { Newsletter, ArticleWithScore } from '@/types/database'

export default function NewslettersPage() {
  const [newsletters, setNewsletters] = useState<Newsletter[]>([])
  const [articles, setArticles] = useState<ArticleWithScore[]>([])
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [generating, setGenerating] = useState(false)
  const [open, setOpen] = useState(false)
  const supabase = createClient()

  async function fetchNewsletters() {
    const { data } = await supabase
      .from('newsletters')
      .select('*')
      .order('created_at', { ascending: false })
    setNewsletters(data ?? [])
  }

  async function fetchScoredArticles() {
    const { data } = await supabase
      .from('articles')
      .select('*, article_scores(*), sources(label, url)')
      .eq('status', 'scored')
      .order('created_at', { ascending: false })
      .limit(50)
    setArticles((data ?? []) as ArticleWithScore[])
  }

  useEffect(() => {
    fetchNewsletters()
    fetchScoredArticles()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleArticle(id: string) {
    setSelectedArticleIds(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    )
  }

  async function handleGenerate() {
    if (!title || selectedArticleIds.length < 1) {
      toast.error('Titre et au moins 1 article requis')
      return
    }
    setGenerating(true)
    try {
      const res = await fetch('/api/newsletters/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, article_ids: selectedArticleIds }),
      })
      const data = await res.json()
      if (res.ok) {
        toast.success('Newsletter générée !')
        setOpen(false)
        setTitle('')
        setSelectedArticleIds([])
        fetchNewsletters()
      } else {
        toast.error(data.error ?? 'Erreur génération')
      }
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Newsletters"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              Nouvelle newsletter
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Générer une newsletter</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-4 py-2">
                <div>
                  <label className="text-sm font-medium mb-1 block">Titre de la newsletter</label>
                  <Input
                    placeholder="Ex: Newsletter IA — Semaine du 20 juin"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">
                    Articles scorés ({articles.length} disponibles)
                  </label>
                  <div className="max-h-52 overflow-y-auto border rounded-lg divide-y">
                    {articles.length === 0 ? (
                      <p className="text-sm text-muted-foreground p-3">
                        Aucun article scoré disponible.
                      </p>
                    ) : (
                      articles.map(article => {
                        const checked = selectedArticleIds.includes(article.id)
                        return (
                          <label
                            key={article.id}
                            className="flex items-start gap-2 p-2.5 cursor-pointer hover:bg-muted/50 transition-colors"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleArticle(article.id)}
                              className="mt-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-medium leading-snug truncate">
                                {article.title}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {article.sources?.label ?? '—'}
                                {article.article_scores
                                  ? ` · Score: ${article.article_scores.final_score}`
                                  : ''}
                              </p>
                            </div>
                          </label>
                        )
                      })
                    )}
                  </div>
                  {selectedArticleIds.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {selectedArticleIds.length} article(s) sélectionné(s)
                    </p>
                  )}
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button
                  onClick={handleGenerate}
                  disabled={generating || !title || selectedArticleIds.length < 1}
                >
                  {generating ? 'Génération en cours...' : 'Générer avec l\'IA'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="p-6">
        {newsletters.length === 0 ? (
          <p className="text-muted-foreground">
            Aucune newsletter. Cliquez sur &quot;Nouvelle newsletter&quot; pour en créer une.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Sujet</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Créée le</TableHead>
                <TableHead className="w-24"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {newsletters.map(newsletter => (
                <TableRow key={newsletter.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {newsletter.title}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                    {newsletter.subject ?? '—'}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={newsletter.status} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(newsletter.created_at).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>
                    <Button
                      render={<Link href={`/newsletters/${newsletter.id}`} />}
                      size="sm"
                      variant="outline"
                    >
                      Ouvrir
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
