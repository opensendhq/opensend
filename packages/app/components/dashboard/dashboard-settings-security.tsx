import { DashboardSettingsPage } from '@/components/dashboard/dashboard-settings-page'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_SECURITY_CONFIRM_ACTION,
  DASHBOARD_SECURITY_CONFIRM_TITLE,
  DASHBOARD_SECURITY_FAILED,
  DASHBOARD_SECURITY_MEMBER_COLUMNS,
  DASHBOARD_SECURITY_MEMBERS_TITLE,
  DASHBOARD_SECURITY_OFF_DESCRIPTION,
  DASHBOARD_SECURITY_OFF_TITLE,
  DASHBOARD_SECURITY_ON_DESCRIPTION,
  DASHBOARD_SECURITY_ON_TITLE,
  DASHBOARD_SECURITY_OPTIONAL,
  DASHBOARD_SECURITY_OWNER_FIRST,
  DASHBOARD_SECURITY_OWNER_ONLY,
  DASHBOARD_SECURITY_PROFILE_LINK,
  DASHBOARD_SECURITY_RELAX_ACTION,
  DASHBOARD_SECURITY_REQUIRED,
  DASHBOARD_SECURITY_RULE_HINT,
  DASHBOARD_SECURITY_RULE_LABEL,
  DASHBOARD_TWO_FACTOR_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_TITLE,
  dashboardSecurityConfirmDescription,
  dashboardSecurityCount,
} from '@/constants/dashboard-two-factor'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Info, ShieldCheck, Warning } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Notice } from '@repo/ui/components/notice'
import { PageLink } from '@repo/ui/components/page-link'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { toast } from '@repo/ui/lib/toast'
import { cn } from '@repo/ui/lib/utils'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'

export function DashboardSettingsSecurity() {
  const securityMemberColumns = useMemo(() => DASHBOARD_SECURITY_MEMBER_COLUMNS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const viewer = useDashboardWorkspace().data?.viewer.email ?? ''
  const [confirming, setConfirming] = useState(false)
  const security = useQuery(
    api.workspace.inspect.queryOptions({}, { refetchInterval: DASHBOARD_LIVE_MS.SLOW }),
  )
  const edit = useMutation(
    api.workspace.edit.mutationOptions({
      onSuccess: (next) => {
        queryClient.setQueryData(api.workspace.inspect.queryKey({}), next)
        setConfirming(false)
        toast.success(
          next.requireTwoFactor ? DASHBOARD_SECURITY_ON_TITLE() : DASHBOARD_SECURITY_OFF_TITLE(),
          {
            description: next.requireTwoFactor
              ? DASHBOARD_SECURITY_ON_DESCRIPTION()
              : DASHBOARD_SECURITY_OFF_DESCRIPTION(),
          },
        )
      },
      onError: dashboardFailed(DASHBOARD_SECURITY_FAILED()),
    }),
  )
  const held = security.data
  const required = held?.requireTwoFactor === true
  const owner = held?.viewer.owner === true
  const unready = owner && !required && held?.viewer.twoFactor !== true
  const members = (held?.members ?? []).map((member) => ({
    ...member,
    you: member.email === viewer,
  }))
  const protectedCount = members.filter((member) => member.twoFactor).length
  const note = !held ? null : !owner ? (
    <Notice icon={Info}>{DASHBOARD_SECURITY_OWNER_ONLY()}</Notice>
  ) : unready ? (
    <Notice tone="warn" icon={Warning}>
      {DASHBOARD_SECURITY_OWNER_FIRST()}
      <PageLink
        to={dashboardPath(DASHBOARD_SCREENS.PROFILE)}
        className={cn(EASED_UNDERLINE_CLASS, 'touch-target [--touch-reach-y:0.75rem]')}
      >
        {DASHBOARD_SECURITY_PROFILE_LINK()}
      </PageLink>
    </Notice>
  ) : null

  return (
    <DashboardSettingsPage>
      <div className="flex flex-col gap-8">
        <SettingsSection
          title={DASHBOARD_TWO_FACTOR_TITLE()}
          description={DASHBOARD_TWO_FACTOR_DESCRIPTION()}
          className="mb-0"
        >
          <SettingsRow
            label={DASHBOARD_SECURITY_RULE_LABEL()}
            icon={ShieldCheck}
            hint={DASHBOARD_SECURITY_RULE_HINT()}
            badge={
              held ? (
                <Badge variant={required ? 'outlineGood' : 'outlineMuted'}>
                  {required ? DASHBOARD_SECURITY_REQUIRED() : DASHBOARD_SECURITY_OPTIONAL()}
                </Badge>
              ) : undefined
            }
            action={
              <Button
                type="button"
                size="sm"
                variant="outline"
                data-demo="require-two-factor"
                disabled={!held || !owner || unready || edit.isPending}
                onClick={() =>
                  required ? edit.mutate({ requireTwoFactor: false }) : setConfirming(true)
                }
              >
                {required ? DASHBOARD_SECURITY_RELAX_ACTION() : DASHBOARD_SECURITY_CONFIRM_ACTION()}
              </Button>
            }
          >
            {note}
          </SettingsRow>
        </SettingsSection>
        {held?.members || security.isPending || security.isError ? (
          <div>
            <SectionHeading
              title={DASHBOARD_SECURITY_MEMBERS_TITLE()}
              description={
                held?.members ? (
                  <AnimatedNumber value={dashboardSecurityCount(protectedCount, members.length)} />
                ) : undefined
              }
            />
            <DataTable
              items={held ? members : undefined}
              columns={securityMemberColumns}
              itemKey={(row) => row.id}
              isLoading={security.isPending}
              isError={security.isError}
              onRetry={() => void security.refetch()}
              empty={{
                title: m['dashboard.settingsSecurity.nobodyHereYet'](),
                description: m['dashboard.settingsSecurity.membersShowUpHere'](),
              }}
            />
          </div>
        ) : null}
        <Dialog open={confirming} onOpenChange={setConfirming}>
          <DialogContent
            frameTitle={DASHBOARD_TWO_FACTOR_TITLE()}
            onFormSubmit={() => {
              if (!edit.isPending) edit.mutate({ requireTwoFactor: true })
            }}
            frameActions={
              <>
                <DialogClose asChild>
                  <Button type="button" variant="ghost">
                    {m['common.actions.cancel']()}
                  </Button>
                </DialogClose>
                <Button type="submit" defaultAction isLoading={edit.isPending}>
                  {DASHBOARD_SECURITY_CONFIRM_ACTION()}
                </Button>
              </>
            }
          >
            <DialogHeader>
              <DialogTitle>{DASHBOARD_SECURITY_CONFIRM_TITLE()}</DialogTitle>
              <DialogDescription>
                {dashboardSecurityConfirmDescription(members.length - protectedCount)}
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardSettingsPage>
  )
}
