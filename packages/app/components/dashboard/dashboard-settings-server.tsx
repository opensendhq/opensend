import {
  DASHBOARD_SERVER_CLOSED_DESCRIPTION,
  DASHBOARD_SERVER_CLOSED_TITLE,
  DASHBOARD_SERVER_ERROR_DESCRIPTION,
  DASHBOARD_SERVER_ERROR_TITLE,
  DASHBOARD_SERVER_LIMITS_FAILED,
  DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION,
  DASHBOARD_SERVER_LIMITS_SAVED_TITLE,
  DASHBOARD_SERVER_NO_WAY_IN,
  DASHBOARD_SERVER_NOT_OWNER,
  DASHBOARD_SERVER_OPENED_DESCRIPTION,
  DASHBOARD_SERVER_OPENED_TITLE,
  DASHBOARD_SERVER_RETRY,
  DASHBOARD_SERVER_SENDING_BODY_CLASS,
  DASHBOARD_SERVER_SENDING_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_TITLE,
  DASHBOARD_SERVER_SIGN_UPS_FAILED,
  DASHBOARD_SERVER_SIGN_UPS_HINT,
  DASHBOARD_SERVER_SIGN_UPS_ICON,
  DASHBOARD_SERVER_SIGN_UPS_LABEL,
  DASHBOARD_SERVER_SIGN_UPS_TITLE,
  dashboardServerLimitValue,
} from '@/constants/dashboard-server'
import type { DashboardApiServer, DashboardApiServerLimits } from '@/types/types/dashboard-api'
import { DashboardServerSending } from '@/components/dashboard/dashboard-server-sending'
import { DashboardServerLimits } from '@/components/dashboard/dashboard-server-limits'
import { DashboardServerSmtp } from '@/components/dashboard/dashboard-server-smtp'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'
import { signInOptions } from '@repo/client/lib/dashboard-auth'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Info, Warning } from '@phosphor-icons/react'
import { Switch } from '@repo/ui/components/switch'
import { Notice } from '@repo/ui/components/notice'
import { wantedValue } from '@/lib/wanted-value'
import { toast } from '@repo/ui/lib/toast'
import type { FormEvent } from 'react'
import { useState } from 'react'

export function DashboardSettingsServer() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const server = useDashboardServer()
  const ways = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions }).data
  const inspected = useDashboardServerInspect().data
  const noWayIn = ways !== undefined && !ways.email && !ways.google && !ways.github
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const data = server.data
  const owner = data?.owner === true

  const kept = (next: DashboardApiServer) => {
    queryClient.setQueryData(api.server.get.queryKey({}), next)
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }
  const signUps = useMutation(
    api.server.update.mutationOptions({
      onSuccess: (next) => {
        kept(next)
        if (next.signUps === DASHBOARD_SIGN_UPS.OPEN) {
          toast.success(DASHBOARD_SERVER_OPENED_TITLE(), {
            description: DASHBOARD_SERVER_OPENED_DESCRIPTION(),
          })
          return
        }
        toast.success(DASHBOARD_SERVER_CLOSED_TITLE(), {
          description: DASHBOARD_SERVER_CLOSED_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_SERVER_SIGN_UPS_FAILED()),
    }),
  )
  const limits = useMutation(
    api.server.update.mutationOptions({
      onSuccess: (next) => {
        kept(next)
        setDrafts({})
        toast.success(DASHBOARD_SERVER_LIMITS_SAVED_TITLE(), {
          description: DASHBOARD_SERVER_LIMITS_SAVED_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_SERVER_LIMITS_FAILED()),
    }),
  )

  if (server.isError && !data) {
    return (
      <EmptySlot
        icon={Warning}
        title={DASHBOARD_SERVER_ERROR_TITLE()}
        description={DASHBOARD_SERVER_ERROR_DESCRIPTION()}
        action={{ label: DASHBOARD_SERVER_RETRY(), onClick: () => server.refetch(), retry: true }}
      />
    )
  }

  const entries = data?.limits ?? []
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
    <>
      {data && !owner ? (
        <Notice icon={Info} className="mb-6">
          {DASHBOARD_SERVER_NOT_OWNER()}
        </Notice>
      ) : null}
      <SettingsSection title={DASHBOARD_SERVER_SIGN_UPS_TITLE()}>
        <SettingsRow
          label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
          icon={DASHBOARD_SERVER_SIGN_UPS_ICON}
          hint={DASHBOARD_SERVER_SIGN_UPS_HINT()}
          action={
            <Switch
              data-demo="server-sign-ups"
              aria-label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
              checked={
                wantedValue(signUps, 'signUps', data?.signUps ?? DASHBOARD_SIGN_UPS.CLOSED) ===
                DASHBOARD_SIGN_UPS.OPEN
              }
              disabled={!owner || signUps.isPending}
              onCheckedChange={(open) =>
                signUps.mutate({
                  signUps: open ? DASHBOARD_SIGN_UPS.OPEN : DASHBOARD_SIGN_UPS.CLOSED,
                })
              }
            />
          }
        >
          {noWayIn ? (
            <Notice tone="warn" icon={Warning}>
              {DASHBOARD_SERVER_NO_WAY_IN()}
            </Notice>
          ) : null}
        </SettingsRow>
      </SettingsSection>
      <SettingsSection
        title={DASHBOARD_SERVER_SENDING_TITLE()}
        description={DASHBOARD_SERVER_SENDING_DESCRIPTION()}
      >
        <div className={DASHBOARD_SERVER_SENDING_BODY_CLASS}>
          <DashboardServerSending />
        </div>
      </SettingsSection>
      <DashboardServerLimits
        entries={entries}
        valueOf={(entry) => drafts[entry.id] ?? savedOf(entry)}
        disabled={!owner}
        idle={idle}
        busy={limits.isPending}
        onChange={(id, value) => setDrafts({ ...drafts, [id]: value })}
        onSubmit={save}
      />
      {inspected ? <DashboardServerSmtp smtp={inspected.smtp} /> : null}
    </>
  )
}
