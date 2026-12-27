import {
  DASHBOARD_PROFILE_LETTERS_BILLING_HINT,
  DASHBOARD_PROFILE_LETTERS_BILLING_LABEL,
  DASHBOARD_PROFILE_LETTERS_FAILED,
  DASHBOARD_PROFILE_LETTERS_OFF_TITLE,
  DASHBOARD_PROFILE_LETTERS_ON_TITLE,
  DASHBOARD_PROFILE_LETTERS_RETRY,
  DASHBOARD_PROFILE_LETTERS_TITLE,
  DASHBOARD_PROFILE_LETTERS_UNREACHABLE,
  DASHBOARD_PROFILE_LETTERS_USAGE_HINT,
  DASHBOARD_PROFILE_LETTERS_USAGE_LABEL,
  dashboardProfileLettersDescription,
  dashboardProfileLettersOff,
  dashboardProfileLettersOn,
} from '@/constants/dashboard-profile'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_ACTOR_KINDS } from '@repo/api/constants/dashboard-sets'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { ChartBar, CreditCard } from '@phosphor-icons/react'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Switch } from '@repo/ui/components/switch'
import { Button } from '@repo/ui/components/button'
import { wantedValue } from '@/lib/wanted-value'
import { toast } from '@repo/ui/lib/toast'

export function DashboardProfileLetters() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const workspace = useDashboardWorkspace().data
  const person = workspace?.viewer.kind === DASHBOARD_ACTOR_KINDS.SESSION
  const notices = useQuery(api.members.inspect.queryOptions({}, { enabled: person }))
  const edit = useMutation(
    api.members.edit.mutationOptions({
      onSuccess: (next, asked) => {
        queryClient.setQueryData(api.members.inspect.queryKey({}), next)
        const on = asked.usage ?? asked.billing ?? true
        const name = workspace?.name ?? ''
        const title = on
          ? DASHBOARD_PROFILE_LETTERS_ON_TITLE()
          : DASHBOARD_PROFILE_LETTERS_OFF_TITLE()
        toast.success(title, {
          description: on ? dashboardProfileLettersOn(name) : dashboardProfileLettersOff(name),
        })
      },
      onError: dashboardFailed(DASHBOARD_PROFILE_LETTERS_FAILED()),
    }),
  )

  if (!workspace || !person) return null
  const held = notices.data
  const failed = notices.isError
    ? DASHBOARD_PROFILE_LETTERS_UNREACHABLE()
    : DASHBOARD_LOADING_TITLE()
  const waiting = held ? undefined : failed
  const retry = notices.isError ? (
    <Button type="button" size="sm" variant="outline" onClick={() => void notices.refetch()}>
      {DASHBOARD_PROFILE_LETTERS_RETRY()}
    </Button>
  ) : undefined

  return (
    <SettingsSection
      title={DASHBOARD_PROFILE_LETTERS_TITLE()}
      description={dashboardProfileLettersDescription(workspace.name)}
    >
      <SettingsRow
        label={DASHBOARD_PROFILE_LETTERS_USAGE_LABEL()}
        icon={ChartBar}
        hint={DASHBOARD_PROFILE_LETTERS_USAGE_HINT()}
        value={waiting}
        action={
          held ? (
            <Switch
              aria-label={DASHBOARD_PROFILE_LETTERS_USAGE_LABEL()}
              data-demo="letters-usage"
              checked={wantedValue(edit, 'usage', held.usage)}
              disabled={edit.isPending}
              onCheckedChange={(usage) => edit.mutate({ usage })}
            />
          ) : (
            retry
          )
        }
      />
      <SettingsRow
        label={DASHBOARD_PROFILE_LETTERS_BILLING_LABEL()}
        icon={CreditCard}
        hint={DASHBOARD_PROFILE_LETTERS_BILLING_HINT()}
        value={waiting}
        action={
          held ? (
            <Switch
              aria-label={DASHBOARD_PROFILE_LETTERS_BILLING_LABEL()}
              data-demo="letters-billing"
              checked={wantedValue(edit, 'billing', held.billing)}
              disabled={edit.isPending}
              onCheckedChange={(billing) => edit.mutate({ billing })}
            />
          ) : undefined
        }
      />
    </SettingsSection>
  )
}
