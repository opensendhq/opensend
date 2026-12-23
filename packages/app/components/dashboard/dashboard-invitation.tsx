import { DashboardPasswordRules } from '@/components/dashboard/dashboard-password-rules'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import { DASHBOARD_SETTINGS_ROLE_DETAILS } from '@/constants/dashboard-settings'
import {
  DASHBOARD_INVITATION_ACTION,
  DASHBOARD_INVITATION_KNOWN,
  DASHBOARD_INVITATION_KNOWN_ACTION,
  DASHBOARD_INVITATION_LOADING_DESCRIPTION,
  DASHBOARD_INVITATION_LOADING_TITLE,
  DASHBOARD_INVITATION_NAME_HINT,
  DASHBOARD_INVITATION_NAME_LABEL,
  DASHBOARD_INVITATION_PASSWORD_LABEL,
  DASHBOARD_INVITATION_REFUSALS,
  DASHBOARD_INVITATION_SIGN_IN,
  DASHBOARD_INVITATION_UNUSABLE_DESCRIPTION,
  DASHBOARD_INVITATION_UNUSABLE_TITLE,
  DASHBOARD_SIGN_IN_ENTER_KEY,
  DASHBOARD_SIGN_IN_UNREACHABLE,
  dashboardInvitationHeading,
  dashboardInvitationIntro,
} from '@/constants/dashboard-sign-in'
import { useDashboardInvitation } from '@/hooks/use-dashboard-invitation'
import { dashboardSignInPath } from '@/lib/dashboard-session'
import { Info, Warning } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { Spinner } from '@repo/ui/components/spinner'
import { useId } from 'react'
import { Link } from 'react-router'
import { DASHBOARD_PASSWORD_PLACEHOLDER, DASHBOARD_PERSON_NAME_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardInvitation() {
  const emailId = useId()
  const nameId = useId()
  const passwordId = useId()
  const problemId = useId()
  const rulesId = useId()
  const state = useDashboardInvitation()
  const { details } = state

  if (state.loading) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_INVITATION_LOADING_TITLE()}
        description={DASHBOARD_INVITATION_LOADING_DESCRIPTION()}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  if (!details) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_INVITATION_UNUSABLE_TITLE()}
        description={DASHBOARD_INVITATION_UNUSABLE_DESCRIPTION()}
      >
        <Notice tone={state.unreachable ? 'bad' : 'warn'} icon={Warning}>
          {state.unreachable
            ? DASHBOARD_SIGN_IN_UNREACHABLE()
            : (DASHBOARD_INVITATION_REFUSALS[state.refusal]?.() ??
              DASHBOARD_INVITATION_REFUSALS.invitation_gone())}
        </Notice>
        <Button asChild variant="outline">
          <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
            {DASHBOARD_INVITATION_SIGN_IN()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  const heading = dashboardInvitationHeading(details.workspace)
  const intro = dashboardInvitationIntro(
    details,
    DASHBOARD_SETTINGS_ROLE_DETAILS[details.role].label(),
  )

  if (details.known) {
    return (
      <DashboardSignInFrame title={heading} description={intro}>
        <Notice icon={Info}>{DASHBOARD_INVITATION_KNOWN()}</Notice>
        <Button asChild>
          <Link
            to={dashboardSignInPath(APP_PATHS.DASHBOARD_INVITATION)}
            className="no-underline"
          >
            {DASHBOARD_INVITATION_KNOWN_ACTION()}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  return (
    <DashboardSignInFrame title={heading} description={intro}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          state.join()
        }}
      >
        <Field label={m['dashboard.invitation.email']()} htmlFor={emailId} collapseError>
          <Input
            id={emailId}
            type="email"
            name="email"
            autoComplete="username"
            readOnly
            value={details.email}
          />
        </Field>
        <Field
          label={DASHBOARD_INVITATION_NAME_LABEL()}
          hint={DASHBOARD_INVITATION_NAME_HINT()}
          htmlFor={nameId}
          collapseError
        >
          <Input
            placeholder={DASHBOARD_PERSON_NAME_PLACEHOLDER()}
            id={nameId}
            name="name"
            autoComplete="name"
            autoFocus
            value={state.name}
            onChange={(event) => state.setName(event.target.value)}
          />
        </Field>
        <Field
          label={DASHBOARD_INVITATION_PASSWORD_LABEL()}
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
            value={state.password}
            aria-invalid={state.problem ? true : undefined}
            aria-describedby={`${rulesId} ${problemId}`}
            onChange={(event) => state.setPassword(event.target.value)}
          />
        </Field>
        <DashboardPasswordRules id={rulesId} password={state.password} />
        <Button type="submit" isLoading={state.busy}>
          {DASHBOARD_INVITATION_ACTION()}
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
