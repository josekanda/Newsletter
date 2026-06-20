'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { KpiCard } from '@/components/shared/kpi-card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  FileTextIcon,
  SparklesIcon,
  BarChart3Icon,
  MailIcon,
  SendIcon,
  UsersIcon,
  AlertCircleIcon,
} from 'lucide-react'
import type { DashboardKpis } from '@/types/database'

export default function OverviewPage() {
  const [kpis, setKpis] = useState<DashboardKpis | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchKpis() {
      try {
        const res = await fetch('/api/dashboard/kpis')
        if (res.ok) setKpis(await res.json())
      } finally {
        setLoading(false)
      }
    }
    fetchKpis()
  }, [])

  return (
    <div>
      <PageHeader title="Vue d'ensemble" />
      <div className="p-6 flex flex-col gap-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : kpis ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <KpiCard
              title="Articles total"
              value={kpis.total_articles}
              icon={FileTextIcon}
            />
            <KpiCard
              title="Articles scorés"
              value={kpis.scored_articles}
              description={`sur ${kpis.total_articles} total`}
              icon={SparklesIcon}
            />
            <KpiCard
              title="Score moyen"
              value={kpis.avg_score > 0 ? `${kpis.avg_score}/100` : '—'}
              icon={BarChart3Icon}
            />
            <KpiCard
              title="Newsletters"
              value={kpis.total_newsletters}
              icon={MailIcon}
            />
            <KpiCard
              title="Envoyées"
              value={kpis.sent_newsletters}
              description={`sur ${kpis.total_newsletters} total`}
              icon={SendIcon}
            />
            <KpiCard
              title="Contacts"
              value={kpis.total_contacts}
              icon={UsersIcon}
            />
            <KpiCard
              title="Erreurs (7j)"
              value={kpis.recent_errors}
              description="derniers 7 jours"
              icon={AlertCircleIcon}
            />
          </div>
        ) : (
          <p className="text-muted-foreground">Impossible de charger les KPIs.</p>
        )}
      </div>
    </div>
  )
}
