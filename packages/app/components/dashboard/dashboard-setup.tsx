import { DashboardServerSending } from '@/components/dashboard/dashboard-server-sending'
import { DashboardSetupInputs } from '@/components/dashboard/dashboard-setup-inputs'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import {
  DASHBOARD_SETUP_ACTION,
  DASHBOARD_SETUP_DESCRIPTION,
  DASHBOARD_SETUP_DONE_DESCRIPTION,
  DASHBOARD_SETUP_DONE_NOTE,
  DASHBOARD_SETUP_DONE_TITLE,
  DASHBOARD_SETUP_HEADING,
  DASHBOARD_SETUP_LOADING_DESCRIPTION,
  DASHBOARD_SETUP_LOADING_TITLE,
  DASHBOARD_SETUP_SENDING_DESCRIPTION,
  DASHBOARD_SETUP_SENDING_HEADING,
  DASHBOARD_SETUP_SENDING_LATER,
  DASHBOARD_SETUP_SIGN_IN,
  DASHBOARD_SETUP_STEPS,
} from '@/constants/dashboard-setup'
import {
  DASHBOARD_SIGN_IN_ENTER_KEY,
  DASHBOARD_SIGN_IN_UNREACHABLE,
} from '@/constants/dashboard-sign-in'
import { useDashboardSetup } from '@/hooks/use-dashboard-setup'
import { Info, Warning } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { DashboardProvider } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { Spinner } from '@repo/ui/components/spinner'
import { Link } from 'react-router'

export function DashboardSetup() {
  const state = useDashboardSetup()

  if (state.step === DASHBOARD_SETUP_STEPS.SENDING) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_SENDING_HEADING()}
        description={DASHBOARD_SETUP_SENDING_DESCRIPTION()}
      >
        <DashboardProvider>
          <DashboardServerSending
            wide
            initial={DASHBOARD_SERVER_SENDINGS.PLATFORM}
            onSaved={state.finish}
          />
        </DashboardProvider>
        <Button variant="ghost" onClick={state.finish}>
          {DASHBOARD_SETUP_SENDING_LATER()}
        </Button>
      </DashboardSignInFrame>
    )
  }

  if (state.loading) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_LOADING_TITLE()}
        description={DASHBOARD_SETUP_LOADING_DESCRIPTION()}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  if (state.unreachable || !state.needed) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_DONE_TITLE()}
        description={DASHBOARD_SETUP_DONE_DESCRIPTION()}
      >
        {state.unreachable ? (
          <Notice tone="bad" icon={Warning}>
            {DASHBOARD_SIGN_IN_UNREACHABLE()}
          </Notice>
        ) : (
          <Notice icon={Info}>{DASHBOARD_SETUP_DONE_NOTE()}</Notice>
        )}
        <Button asChild variant="outline">
          <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
            {DASHBOARD_SETUP_SIGN_IN()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  return (
    <DashboardSignInFrame
      title={DASHBOARD_SETUP_HEADING()}
      description={DASHBOARD_SETUP_DESCRIPTION()}
    >
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          state.submit()
        }}
      >
        <DashboardSetupInputs
          values={state.values}
          problems={state.problems}
          autoFocus
          onChange={state.change}
        />
        {state.fault ? (
          <Notice tone="bad" icon={Warning}>
            {state.fault}
          </Notice>
        ) : null}
        <Button type="submit" data-demo="setup-submit" isLoading={state.busy}>
          {DASHBOARD_SETUP_ACTION()}
          <Kbd
            aria-hidden
            keys={DASHBOARD_SIGN_IN_ENTER_KEY}
            tone="inverted"
            className="hidden sm:inline-flex"
          />
        </Button>
      </form>
    </DashboardSignInFrame>
  )
}
