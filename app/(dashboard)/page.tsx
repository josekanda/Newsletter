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
// eslint-disable-next-line @typescript-eslint/no-require-imports
const {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
// eslint-disable-next-line @typescript-eslint/no-var-requires
} = require('recharts')
/* eslint-disable @typescript-eslint/no-explicit-any */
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
      <div className="p-6 flex flex-col gap-8">

        {/* KPI cards */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        ) : kpis ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <KpiCard title="Articles total" value={kpis.total_articles} icon={FileTextIcon} />
            <KpiCard title="Articles scorés" value={kpis.scored_articles} description={`sur ${kpis.total_articles} total`} icon={SparklesIcon} />
            <KpiCard title="Score moyen" value={kpis.avg_score > 0 ? `${kpis.avg_score}/100` : '—'} icon={BarChart3Icon} />
            <KpiCard title="Newsletters" value={kpis.total_newsletters} icon={MailIcon} />
            <KpiCard title="Envoyées" value={kpis.sent_newsletters} description={`sur ${kpis.total_newsletters} total`} icon={SendIcon} />
            <KpiCard title="Contacts" value={kpis.total_contacts} icon={UsersIcon} />
            <KpiCard title="Erreurs (7j)" value={kpis.recent_errors} description="derniers 7 jours" icon={AlertCircleIcon} />
          </div>
        ) : (
          <p className="text-muted-foreground">Impossible de charger les KPIs.</p>
        )}

        {/* Charts */}
        {kpis && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

            {/* Score distribution — donut */}
            <div className="rounded-xl border bg-card p-5">
              <h3 className="text-sm font-semibold mb-1">Répartition des scores</h3>
              <p className="text-xs text-muted-foreground mb-4">Qualité des articles scorés par l&apos;IA</p>
              {(kpis.score_distribution ?? []).every(d => d.value === 0) ? (
                <p className="text-sm text-muted-foreground text-center py-10">Aucun article scoré</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={kpis.score_distribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {(kpis.score_distribution ?? []).map((entry, i) => (
                        <Cell key={i} fill={entry.fill} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      formatter={(value: any, name: any) => [`${value} articles`, name]}
                    />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(value: string) => <span style={{ fontSize: 11, color: 'var(--muted-foreground)' }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Articles par source — bar chart */}
            <div className="rounded-xl border bg-card p-5">
              <h3 className="text-sm font-semibold mb-1">Articles par source</h3>
              <p className="text-xs text-muted-foreground mb-4">Top sources par volume d&apos;articles récupérés</p>
              {(kpis.articles_by_source ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-10">Aucune source avec articles</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={kpis.articles_by_source} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                      formatter={(value: any) => [`${value} articles`, '']}
                    />
                    <Bar dataKey="articles" fill="oklch(0.54 0.215 22)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  )
}
