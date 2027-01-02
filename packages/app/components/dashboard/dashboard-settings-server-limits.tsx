import {
  DASHBOARD_SERVER_LIMITS_FAILED,
  DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION,
  DASHBOARD_SERVER_LIMITS_SAVED_TITLE,
  dashboardServerLimitValue,
} from '@/constants/dashboard-server'
import type { DashboardApiServer, DashboardApiServerLimits } from '@/types/types/dashboard-api'
import type { DashboardSettingsServerPartProps } from '@/types/interfaces/dashboard-server'
import { DashboardServerLimits } from '@/components/dashboard/dashboard-server-limits'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { useMutation } from '@tanstack/react-query'
import { toast } from '@repo/ui/lib/toast'
import type { FormEvent } from 'react'
import { useState } from 'react'

export function DashboardSettingsServerLimits({ server, onKept }: DashboardSettingsServerPartProps) {
  const api = useDashboard()
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const limits = useMutation(
    api.server.update.mutationOptions({
      onSuccess: (next) => {
        onKept(next)
        setDrafts({})
        toast.success(DASHBOARD_SERVER_LIMITS_SAVED_TITLE(), {
          description: DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_SERVER_LIMITS_FAILED()),
    }),
  )
  const owner = server?.owner === true
  const entries = server?.limits ?? []
  const savedOf = (entry: DashboardApiServer['limits'][number]): string =>
    dashboardServerLimitValue(entry.limit)
  const changed = entries.filter((entry) => (drafts[entry.id] ?? savedOf(entry)) !== savedOf(entry))
  const idle = !owner || changed.length === 0 || limits.isPending

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (idle) return
    const asked: DashboardApiServerLimits = Object.fromEntries(
      changed.map((entry) => {
        const typed = drafts[entry.id] ?? ''
        return [entry.id, typed === '' ? null : Number(typed)]
      }),
    )
    limits.mutate({ limits: asked })
  }

  return (
    <DashboardServerLimits
      entries={entries}
      valueOf={(entry) => drafts[entry.id] ?? savedOf(entry)}
      disabled={!owner}
      idle={idle}
      busy={limits.isPending}
      onChange={(id, value) => setDrafts({ ...drafts, [id]: value })}
      onSubmit={save}
    />
  )
}
