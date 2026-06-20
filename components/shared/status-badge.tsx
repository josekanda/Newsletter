import { Badge } from '@/components/ui/badge'

type Status = 'pending' | 'scored' | 'needs_review' | 'error' | 'draft' | 'ready' | 'sent'

const statusConfig: Record<Status, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending:      { label: 'En attente', variant: 'secondary' },
  scored:       { label: 'Scoré',      variant: 'default' },
  needs_review: { label: 'À réviser', variant: 'outline' },
  error:        { label: 'Erreur',     variant: 'destructive' },
  draft:        { label: 'Brouillon',  variant: 'secondary' },
  ready:        { label: 'Prêt',       variant: 'default' },
  sent:         { label: 'Envoyé',     variant: 'default' },
}

export function StatusBadge({ status }: { status: Status }) {
  const config = statusConfig[status] ?? { label: status, variant: 'outline' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}
