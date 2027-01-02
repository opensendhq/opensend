import {
  DASHBOARD_SERVER_CLOSED_DESCRIPTION,
  DASHBOARD_SERVER_CLOSED_TITLE,
  DASHBOARD_SERVER_NO_WAY_IN,
  DASHBOARD_SERVER_OPENED_DESCRIPTION,
  DASHBOARD_SERVER_OPENED_TITLE,
  DASHBOARD_SERVER_SIGN_UPS_FAILED,
  DASHBOARD_SERVER_SIGN_UPS_HINT,
  DASHBOARD_SERVER_SIGN_UPS_ICON,
  DASHBOARD_SERVER_SIGN_UPS_LABEL,
  DASHBOARD_SERVER_SIGN_UPS_TITLE,
} from '@/constants/dashboard-server'
import type { DashboardSettingsServerPartProps } from '@/types/interfaces/dashboard-server'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import { signInOptions } from '@repo/client/lib/dashboard-auth'
import { useMutation, useQuery } from '@tanstack/react-query'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Switch } from '@repo/ui/components/switch'
import { Notice } from '@repo/ui/components/notice'
import { wantedValue } from '@/lib/wanted-value'
import { Warning } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'

export function DashboardSettingsServerSignUps({ server, onKept }: DashboardSettingsServerPartProps) {
  const api = useDashboard()
  const ways = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions }).data
  const noWayIn = ways !== undefined && !ways.email && !ways.google && !ways.github
  const signUps = useMutation(
    api.server.update.mutationOptions({
      onSuccess: (next) => {
        onKept(next)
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

  return (
    <SettingsSection title={DASHBOARD_SERVER_SIGN_UPS_TITLE()} className="mb-0">
      <SettingsRow
        label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
        icon={DASHBOARD_SERVER_SIGN_UPS_ICON}
        hint={DASHBOARD_SERVER_SIGN_UPS_HINT()}
        action={
          <Switch
            data-demo="server-sign-ups"
            aria-label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
            checked={
              wantedValue(signUps, 'signUps', server?.signUps ?? DASHBOARD_SIGN_UPS.CLOSED) ===
              DASHBOARD_SIGN_UPS.OPEN
            }
            disabled={server?.owner !== true || signUps.isPending}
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
  )
}
