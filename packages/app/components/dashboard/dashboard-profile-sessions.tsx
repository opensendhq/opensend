import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import {
  DASHBOARD_PROFILE_SESSIONS_ACTION,
  DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINE,
  DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINKED,
  DASHBOARD_PROFILE_SESSIONS_CONFIRM_TITLE,
  DASHBOARD_PROFILE_SESSIONS_DONE_LINE,
  DASHBOARD_PROFILE_SESSIONS_DONE_TITLE,
  DASHBOARD_PROFILE_SESSIONS_FAILED_LINE,
  DASHBOARD_PROFILE_SESSIONS_FAILED_TITLE,
  DASHBOARD_PROFILE_SESSIONS_HINT,
  DASHBOARD_PROFILE_SESSIONS_LABEL,
  DASHBOARD_PROFILE_SESSIONS_TITLE,
  DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
} from '@/constants/dashboard-profile'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { SignOut } from '@phosphor-icons/react'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_AUTH_PROVIDER_IDS,
} from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import { otherSessionsSignedOut, signInProviders } from '@repo/client/lib/dashboard-auth'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardProfileSessions() {
  const queryClient = useQueryClient()
  const viewer = useDashboardWorkspace().data?.viewer
  const person = viewer?.kind === DASHBOARD_ACTOR_KINDS.SESSION
  const [asking, setAsking] = useState(false)
  const providers = useQuery({
    queryKey: DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
    queryFn: signInProviders,
    enabled: person,
  })
  const linked = valuesOf(DASHBOARD_AUTH_PROVIDER_IDS).some((id) => providers.data?.includes(id))
  const end = useMutation({
    mutationFn: otherSessionsSignedOut,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_SIGN_IN_PROVIDERS_QUERY })
      toast.success(DASHBOARD_PROFILE_SESSIONS_DONE_TITLE(), {
        description: DASHBOARD_PROFILE_SESSIONS_DONE_LINE(),
      })
    },
    onError: () => {
      toast.error(DASHBOARD_PROFILE_SESSIONS_FAILED_TITLE(), {
        description: DASHBOARD_PROFILE_SESSIONS_FAILED_LINE(),
      })
    },
    onSettled: () => setAsking(false),
  })

  return (
    <>
      <SettingsSection title={DASHBOARD_PROFILE_SESSIONS_TITLE()}>
        <SettingsRow
          label={DASHBOARD_PROFILE_SESSIONS_LABEL()}
          icon={SignOut}
          hint={DASHBOARD_PROFILE_SESSIONS_HINT()}
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-demo="sign-out-others"
              disabled={!person || end.isPending}
              onClick={() => setAsking(true)}
            >
              {DASHBOARD_PROFILE_SESSIONS_ACTION()}
            </Button>
          }
        />
      </SettingsSection>
      <DashboardRemoveDialog
        open={asking}
        onOpenChange={setAsking}
        title={DASHBOARD_PROFILE_SESSIONS_CONFIRM_TITLE()}
        description={
          linked
            ? DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINKED()
            : DASHBOARD_PROFILE_SESSIONS_CONFIRM_LINE()
        }
        actionLabel={DASHBOARD_PROFILE_SESSIONS_ACTION()}
        busy={end.isPending}
        onConfirm={() => {
          if (!end.isPending) end.mutate()
        }}
        data-demo="sign-out-others-confirm"
      />
    </>
  )
}
