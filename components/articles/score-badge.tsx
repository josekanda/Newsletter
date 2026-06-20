import { Badge } from '@/components/ui/badge'

export function ScoreBadge({ score }: { score: number }) {
  const variant = score >= 70 ? 'default' : score >= 40 ? 'secondary' : 'destructive'
  return <Badge variant={variant}>{score}/100</Badge>
}
