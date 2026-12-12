import {
  DASHBOARD_IMAGE_HOSTING_FAILED,
  DASHBOARD_IMAGE_HOSTING_HINT,
  DASHBOARD_IMAGE_HOSTING_LABEL,
  DASHBOARD_IMAGE_HOSTING_OFF_DESCRIPTION,
  DASHBOARD_IMAGE_HOSTING_OFF_TITLE,
  DASHBOARD_IMAGE_HOSTING_ON_DESCRIPTION,
  DASHBOARD_IMAGE_HOSTING_ON_TITLE,
  DASHBOARD_IMAGE_HOSTING_UNCONNECTED,
  DASHBOARD_IMAGE_HOSTING_WARNING,
} from '@/constants/dashboard-images'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { imageHostingOf } from '@/lib/dashboard-images'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { ImagesSquare, Info, Warning } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Notice } from '@repo/ui/components/notice'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { Switch } from '@repo/ui/components/switch'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export function DashboardSettingsImageHosting() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace()
  const hosting = imageHostingOf(workspace.data)
  const update = useMutation(
    api.workspace.update.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.get.queryKey({}), next)
        if (next.hostImages) {
          toast.success(DASHBOARD_IMAGE_HOSTING_ON_TITLE(), {
            description: DASHBOARD_IMAGE_HOSTING_ON_DESCRIPTION(),
          })
          return
        }
        toast.success(DASHBOARD_IMAGE_HOSTING_OFF_TITLE(), {
          description: DASHBOARD_IMAGE_HOSTING_OFF_DESCRIPTION(),
        })
      },
      onError: dashboardFailed(DASHBOARD_IMAGE_HOSTING_FAILED()),
    }),
  )

  return (
    <SettingsRow
      label={DASHBOARD_IMAGE_HOSTING_LABEL()}
      icon={ImagesSquare}
      hint={DASHBOARD_IMAGE_HOSTING_HINT()}
      action={
        <Switch
          data-demo="image-hosting"
          aria-label={DASHBOARD_IMAGE_HOSTING_LABEL()}
          checked={hosting.connected && hosting.on}
          disabled={!workspace.data || !hosting.connected || update.isPending}
          onCheckedChange={(hostImages) => update.mutate({ hostImages })}
        />
      }
    >
      {!workspace.data ? null : !hosting.connected ? (
        <Notice icon={Info}>{DASHBOARD_IMAGE_HOSTING_UNCONNECTED()}</Notice>
      ) : hosting.on ? null : (
        <Notice tone="warn" icon={Warning}>
          {DASHBOARD_IMAGE_HOSTING_WARNING()}
        </Notice>
      )}
    </SettingsRow>
  )
}
