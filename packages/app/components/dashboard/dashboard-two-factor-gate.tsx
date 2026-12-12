import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import { DashboardTwoFactorCodes } from '@/components/dashboard/dashboard-two-factor-codes'
import { DashboardTwoFactorSetupFields } from '@/components/dashboard/dashboard-two-factor-setup-fields'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import {
  DASHBOARD_TWO_FACTOR_GATE_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_GATE_OPEN,
  DASHBOARD_TWO_FACTOR_GATE_OTHERS,
  DASHBOARD_TWO_FACTOR_GATE_SAVED_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_GATE_SIGN_OUT,
  DASHBOARD_TWO_FACTOR_GATE_START,
  DASHBOARD_TWO_FACTOR_GATE_WORKSPACE,
  DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_SETUP_STEPS,
  DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN,
  DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_TURN_ON,
  dashboardTwoFactorGateTitle,
} from '@/constants/dashboard-two-factor'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { useDashboardTwoFactor } from '@/hooks/use-dashboard-two-factor'
import { useDashboardTwoFactorSetup } from '@/hooks/use-dashboard-two-factor-setup'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import type { DashboardTwoFactorGateProps } from '@/types/interfaces/dashboard-two-factor'
import { Info, SignOut, Warning } from '@phosphor-icons/react'
import { dashboardAuth } from '@repo/client/lib/dashboard-auth'
import { chooseWorkspace } from '@repo/client/lib/dashboard-workspace'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { Spinner } from '@repo/ui/components/spinner'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

export function DashboardTwoFactorGate({ onOpened }: DashboardTwoFactorGateProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const account = useQuery(api.account.get.queryOptions({}))
  const status = useDashboardTwoFactor()
  const setup = useDashboardTwoFactorSetup()
  const workspaces = account.data?.workspaces ?? []
  const current = workspaces.find((workspace) => workspace.current)
  const others = workspaces.filter((workspace) => !workspace.current)
  const saving = setup.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.CODES
  const scanning = setup.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.SCAN
  const stale = setup.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.STALE
  const starting = setup.step === DASHBOARD_TWO_FACTOR_SETUP_STEPS.STARTING
  const ready = status.data?.enabled === true

  const enter = () => {
    void queryClient.invalidateQueries()
    onOpened()
  }

  const open = (id: string) => {
    chooseWorkspace(id)
    void queryClient.invalidateQueries()
    void navigate(APP_PATHS.DASHBOARD)
  }

  const signOut = () => {
    void dashboardAuth.signOut().finally(() => {
      chooseWorkspace(null)
      queryClient.clear()
      void navigate(dashboardSignInPath(), { replace: true })
    })
  }

  return (
    <DashboardSignInFrame
      title={dashboardTwoFactorGateTitle(current?.name ?? DASHBOARD_TWO_FACTOR_GATE_WORKSPACE())}
      description={
        saving
          ? DASHBOARD_TWO_FACTOR_GATE_SAVED_DESCRIPTION()
          : scanning
            ? DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION()
            : DASHBOARD_TWO_FACTOR_GATE_DESCRIPTION()
      }
    >
      {saving ? (
        <>
          <DashboardTwoFactorCodes
            codes={setup.backupCodes}
            account={status.data?.email ?? ''}
          />
          <Button type="button" onClick={enter}>
            {DASHBOARD_TWO_FACTOR_GATE_OPEN()}
          </Button>
        </>
      ) : null}
      {scanning ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            setup.confirm()
          }}
        >
          <DashboardTwoFactorSetupFields state={setup} stacked />
          <Button type="submit" isLoading={setup.busy}>
            {DASHBOARD_TWO_FACTOR_TURN_ON()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
        </form>
      ) : null}
      {starting ? <Spinner /> : null}
      {stale ? (
        <>
          <Notice icon={Info}>{DASHBOARD_TWO_FACTOR_STALE_DESCRIPTION()}</Notice>
          <Button type="button" onClick={setup.signInAgain}>
            {DASHBOARD_TWO_FACTOR_SIGN_IN_AGAIN()}
          </Button>
        </>
      ) : null}
      {!saving && !scanning && !starting && !stale ? (
        <>
          {setup.problem ? (
            <Notice tone="bad" icon={Warning}>
              {setup.problem}
            </Notice>
          ) : null}
          {ready ? (
            <Button type="button" onClick={enter}>
              {DASHBOARD_TWO_FACTOR_GATE_OPEN()}
            </Button>
          ) : (
            <Button type="button" data-demo="two-factor-gate" onClick={setup.start}>
              {DASHBOARD_TWO_FACTOR_GATE_START()}
            </Button>
          )}
        </>
      ) : null}
      {saving ? null : (
        <div className="flex flex-col gap-2 border-t pt-4">
          {others.length > 0 ? (
            <>
              <p className="text-muted-foreground text-support">
                {DASHBOARD_TWO_FACTOR_GATE_OTHERS()}
              </p>
              {others.map((workspace) => (
                <Button
                  key={workspace.id}
                  type="button"
                  variant="outline"
                  onClick={() => open(workspace.id)}
                >
                  {workspace.name}
                </Button>
              ))}
            </>
          ) : null}
          <Button type="button" variant="quiet" size="sm" className="self-start" onClick={signOut}>
            <SignOut />
            {DASHBOARD_TWO_FACTOR_GATE_SIGN_OUT()}
          </Button>
        </div>
      )}
    </DashboardSignInFrame>
  )
}
