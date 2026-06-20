'use client'

import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { createClient } from '@/lib/supabase/client'
import type { EmailLog } from '@/types/database'

interface EmailLogWithNewsletter extends EmailLog {
  newsletters: { title: string } | null
}

export default function EmailLogsPage() {
  const [logs, setLogs] = useState<EmailLogWithNewsletter[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchLogs() {
      setLoading(true)
      const { data } = await supabase
        .from('email_logs')
        .select('*, newsletters(title)')
        .order('created_at', { ascending: false })
        .limit(100)
      setLogs((data ?? []) as EmailLogWithNewsletter[])
      setLoading(false)
    }
    fetchLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <PageHeader title="Logs d'envoi" />
      <div className="p-6">
        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full rounded-md" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <p className="text-muted-foreground">Aucun log d&apos;envoi pour le moment.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Newsletter</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Destinataires</TableHead>
                <TableHead>Livrés</TableHead>
                <TableHead>Ouverts</TableHead>
                <TableHead>Cliqués</TableHead>
                <TableHead>Bounces</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map(log => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium max-w-xs truncate">
                    {log.newsletters?.title ?? '—'}
                  </TableCell>
                  <TableCell>
                    {log.error_message ? (
                      <Badge variant="destructive">Erreur</Badge>
                    ) : (
                      <Badge variant="default">Succès</Badge>
                    )}
                  </TableCell>
                  <TableCell>{log.recipient_count}</TableCell>
                  <TableCell>{log.delivered}</TableCell>
                  <TableCell>{log.opened}</TableCell>
                  <TableCell>{log.clicked}</TableCell>
                  <TableCell>{log.bounced}</TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {new Date(log.created_at).toLocaleDateString('fr-FR')}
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
