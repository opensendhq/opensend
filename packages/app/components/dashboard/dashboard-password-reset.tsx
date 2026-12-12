import { DashboardPasswordRules } from '@/components/dashboard/dashboard-password-rules'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import {
  DASHBOARD_PASSWORD_RESET_AGAIN,
  DASHBOARD_PASSWORD_RESET_ASK,
  DASHBOARD_PASSWORD_RESET_ASKED_DESCRIPTION,
  DASHBOARD_PASSWORD_RESET_ASKED_HEADING,
  DASHBOARD_PASSWORD_RESET_CHOOSE,
  DASHBOARD_PASSWORD_RESET_CHOOSE_HEADING,
  DASHBOARD_PASSWORD_RESET_DESCRIPTION,
  DASHBOARD_PASSWORD_RESET_DONE_DESCRIPTION,
  DASHBOARD_PASSWORD_RESET_DONE_HEADING,
  DASHBOARD_PASSWORD_RESET_DONE_NOTE,
  DASHBOARD_PASSWORD_RESET_EMAIL_LABEL,
  DASHBOARD_PASSWORD_RESET_GONE_DESCRIPTION,
  DASHBOARD_PASSWORD_RESET_GONE_HEADING,
  DASHBOARD_PASSWORD_RESET_GONE_NOTE,
  DASHBOARD_PASSWORD_RESET_HEADING,
  DASHBOARD_PASSWORD_RESET_LOADING_DESCRIPTION,
  DASHBOARD_PASSWORD_RESET_LOADING_HEADING,
  DASHBOARD_PASSWORD_RESET_PASSWORD_LABEL,
  DASHBOARD_PASSWORD_RESET_SIGN_IN,
  DASHBOARD_PASSWORD_RESET_STAGES,
  dashboardPasswordResetAsked,
  dashboardPasswordResetFor,
} from '@/constants/dashboard-password-reset'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import { useDashboardPasswordReset } from '@/hooks/use-dashboard-password-reset'
import { CheckCircle, Info, Warning } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { Spinner } from '@repo/ui/components/spinner'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { useId } from 'react'
import { Link } from 'react-router'
import { DASHBOARD_PASSWORD_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardPasswordReset() {
  const emailId = useId()
  const passwordId = useId()
  const problemId = useId()
  const rulesId = useId()
  const state = useDashboardPasswordReset()

  if (state.loading) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_PASSWORD_RESET_LOADING_HEADING()}
        description={DASHBOARD_PASSWORD_RESET_LOADING_DESCRIPTION()}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  if (state.stage === DASHBOARD_PASSWORD_RESET_STAGES.ASKED) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_PASSWORD_RESET_ASKED_HEADING()}
        description={DASHBOARD_PASSWORD_RESET_ASKED_DESCRIPTION()}
      >
        <Notice icon={Info}>{dashboardPasswordResetAsked(state.email.trim())}</Notice>
        <Button asChild variant="outline">
          <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
            {DASHBOARD_PASSWORD_RESET_SIGN_IN()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  if (state.stage === DASHBOARD_PASSWORD_RESET_STAGES.DONE) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_PASSWORD_RESET_DONE_HEADING()}
        description={DASHBOARD_PASSWORD_RESET_DONE_DESCRIPTION()}
      >
        <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
          {DASHBOARD_PASSWORD_RESET_DONE_NOTE()}
        </Notice>
        <Button asChild>
          <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
            {DASHBOARD_PASSWORD_RESET_SIGN_IN()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  if (state.stage === DASHBOARD_PASSWORD_RESET_STAGES.GONE) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_PASSWORD_RESET_GONE_HEADING()}
        description={DASHBOARD_PASSWORD_RESET_GONE_DESCRIPTION()}
      >
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_PASSWORD_RESET_GONE_NOTE()}
        </Notice>
        <Button asChild>
          <Link to={APP_PATHS.DASHBOARD_PASSWORD_RESET} className="no-underline">
            {DASHBOARD_PASSWORD_RESET_AGAIN()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  if (state.stage === DASHBOARD_PASSWORD_RESET_STAGES.CHOOSE) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_PASSWORD_RESET_CHOOSE_HEADING()}
        description={dashboardPasswordResetFor(state.email)}
      >
        <form
          noValidate
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            state.choose()
          }}
        >
          <input type="hidden" name="email" autoComplete="username" value={state.email} readOnly />
          <Field
            label={DASHBOARD_PASSWORD_RESET_PASSWORD_LABEL()}
            htmlFor={passwordId}
            error={state.problem}
            errorId={problemId}
            collapseError
          >
            <PasswordInput
              placeholder={DASHBOARD_PASSWORD_PLACEHOLDER()}
              id={passwordId}
              name="password"
              autoComplete="new-password"
              autoFocus
              value={state.password}
              aria-invalid={state.problem ? true : undefined}
              aria-describedby={`${rulesId} ${problemId}`}
              onChange={(event) => state.setPassword(event.target.value)}
            />
          </Field>
          <DashboardPasswordRules id={rulesId} password={state.password} />
          <Button type="submit" isLoading={state.busy}>
            {DASHBOARD_PASSWORD_RESET_CHOOSE()}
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

  return (
    <DashboardSignInFrame
      title={DASHBOARD_PASSWORD_RESET_HEADING()}
      description={DASHBOARD_PASSWORD_RESET_DESCRIPTION()}
    >
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          state.ask()
        }}
      >
        <Field
          label={DASHBOARD_PASSWORD_RESET_EMAIL_LABEL()}
          htmlFor={emailId}
          error={state.problem}
          errorId={problemId}
          collapseError
        >
          <Input
            id={emailId}
            type="email"
            name="email"
            autoComplete="username"
            autoFocus
            placeholder={m['dashboard.passwordReset.nameExampleCom']()}
            value={state.email}
            aria-invalid={state.problem ? true : undefined}
            aria-describedby={problemId}
            onChange={(event) => state.setEmail(event.target.value)}
          />
        </Field>
        <Button type="submit" isLoading={state.busy}>
          {DASHBOARD_PASSWORD_RESET_ASK()}
          <Kbd
            aria-hidden
            keys={DASHBOARD_SIGN_IN_ENTER_KEY}
            tone="inverted"
            className="hidden sm:inline-flex"
          />
        </Button>
      </form>
      <Button asChild variant="quiet" size="sm">
        <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
          {DASHBOARD_PASSWORD_RESET_SIGN_IN()}
        </Link>
      </Button>
    </DashboardSignInFrame>
  )
}
