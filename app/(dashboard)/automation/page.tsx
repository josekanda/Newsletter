import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ClockIcon } from 'lucide-react'

export default function AutomationPage() {
  return (
    <div>
      <PageHeader title="Automation" />
      <div className="p-6">
        <Card className="max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ClockIcon className="size-5 text-muted-foreground" />
              <CardTitle>Automatisation planifiée</CardTitle>
              <Badge variant="secondary">Bientôt disponible</Badge>
            </div>
            <CardDescription>
              Planifiez automatiquement le scraping, le scoring et l&apos;envoi de vos newsletters.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>• Scraping automatique selon une fréquence définie</li>
              <li>• Scoring IA des nouveaux articles</li>
              <li>• Génération et envoi de newsletter planifiés</li>
              <li>• Filtrage par score minimum et sources</li>
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Cette fonctionnalité sera disponible dans une prochaine version du MVP.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
