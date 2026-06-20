import { PageHeader } from '@/components/layout/page-header'

export default function OverviewPage() {
  return (
    <div>
      <PageHeader title="Vue d'ensemble" />
      <div className="p-6">
        <p className="text-muted-foreground">KPIs en cours de construction...</p>
      </div>
    </div>
  )
}
