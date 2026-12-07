import { DashboardPasswordRules } from '@/components/dashboard/dashboard-password-rules'
import { DashboardServerSending } from '@/components/dashboard/dashboard-server-sending'
import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import {
  DASHBOARD_SETUP_ACTION,
  DASHBOARD_SETUP_CODE_HINT,
  DASHBOARD_SETUP_CODE_LABEL,
  DASHBOARD_SETUP_COMPANY_HINT,
  DASHBOARD_SETUP_COMPANY_LABEL,
  DASHBOARD_SETUP_DESCRIPTION,
  DASHBOARD_SETUP_DONE_DESCRIPTION,
  DASHBOARD_SETUP_DONE_NOTE,
  DASHBOARD_SETUP_DONE_TITLE,
  DASHBOARD_SETUP_EMAIL_LABEL,
  DASHBOARD_SETUP_FIELDS,
  DASHBOARD_SETUP_HEADING,
  DASHBOARD_SETUP_LOADING_DESCRIPTION,
  DASHBOARD_SETUP_LOADING_TITLE,
  DASHBOARD_SETUP_NAME_HINT,
  DASHBOARD_SETUP_NAME_LABEL,
  DASHBOARD_SETUP_PASSWORD_LABEL,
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
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { Spinner } from '@repo/ui/components/spinner'
import { useId } from 'react'
import { Link } from 'react-router'

export function DashboardSetup() {
  const codeId = useId()
  const companyId = useId()
  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const problemId = useId()
  const rulesId = useId()
  const state = useDashboardSetup()
  const { values, problems } = state

  if (state.step === DASHBOARD_SETUP_STEPS.SENDING) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_SENDING_HEADING}
        description={DASHBOARD_SETUP_SENDING_DESCRIPTION}
      >
        <DashboardProvider>
          <DashboardServerSending
            wide
            initial={DASHBOARD_SERVER_SENDINGS.PLATFORM}
            onSaved={state.finish}
          />
        </DashboardProvider>
        <Button variant="ghost" onClick={state.finish}>
          {DASHBOARD_SETUP_SENDING_LATER}
        </Button>
      </DashboardSignInFrame>
    )
  }

  if (state.loading) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_LOADING_TITLE}
        description={DASHBOARD_SETUP_LOADING_DESCRIPTION}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  if (state.unreachable || !state.needed) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SETUP_DONE_TITLE}
        description={DASHBOARD_SETUP_DONE_DESCRIPTION}
      >
        {state.unreachable ? (
          <Notice tone="bad" icon={Warning}>
            {DASHBOARD_SIGN_IN_UNREACHABLE}
          </Notice>
        ) : (
          <Notice icon={Info}>{DASHBOARD_SETUP_DONE_NOTE}</Notice>
        )}
        <Button asChild variant="outline">
          <Link to={APP_PATHS.DASHBOARD_SIGN_IN} className="no-underline">
            {DASHBOARD_SETUP_SIGN_IN}
          </Link>
        </Button>
      </DashboardSignInFrame>
    )
  }

  return (
    <DashboardSignInFrame title={DASHBOARD_SETUP_HEADING} description={DASHBOARD_SETUP_DESCRIPTION}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          state.submit()
        }}
      >
        <Field
          label={DASHBOARD_SETUP_CODE_LABEL}
          hint={DASHBOARD_SETUP_CODE_HINT}
          htmlFor={codeId}
          error={problems.code}
          collapseError
        >
          <Input
            id={codeId}
            name="setup-code"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus={!values.code}
            value={values.code}
            aria-invalid={problems.code ? true : undefined}
            onChange={(event) => state.change(DASHBOARD_SETUP_FIELDS.CODE, event.target.value)}
          />
        </Field>
        <Field
          label={DASHBOARD_SETUP_COMPANY_LABEL}
          hint={DASHBOARD_SETUP_COMPANY_HINT}
          htmlFor={companyId}
          error={problems.company}
          collapseError
        >
          <Input
            id={companyId}
            name="organization"
            autoComplete="organization"
            autoFocus={Boolean(values.code)}
            value={values.company}
            aria-invalid={problems.company ? true : undefined}
            onChange={(event) => state.change(DASHBOARD_SETUP_FIELDS.COMPANY, event.target.value)}
          />
        </Field>
        <Field
          label={DASHBOARD_SETUP_NAME_LABEL}
          hint={DASHBOARD_SETUP_NAME_HINT}
          htmlFor={nameId}
          collapseError
        >
          <Input
            id={nameId}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(event) => state.change(DASHBOARD_SETUP_FIELDS.NAME, event.target.value)}
          />
        </Field>
        <Field
          label={DASHBOARD_SETUP_EMAIL_LABEL}
          htmlFor={emailId}
          error={problems.email}
          collapseError
        >
          <Input
            id={emailId}
            type="email"
            name="email"
            autoComplete="username"
            value={values.email}
            aria-invalid={problems.email ? true : undefined}
            onChange={(event) => state.change(DASHBOARD_SETUP_FIELDS.EMAIL, event.target.value)}
          />
        </Field>
        <Field
          label={DASHBOARD_SETUP_PASSWORD_LABEL}
          htmlFor={passwordId}
          error={problems.password}
          errorId={problemId}
          collapseError
        >
          <PasswordInput
            id={passwordId}
            name="password"
            autoComplete="new-password"
            value={values.password}
            aria-invalid={problems.password ? true : undefined}
            aria-describedby={`${rulesId} ${problemId}`}
            onChange={(event) => state.change(DASHBOARD_SETUP_FIELDS.PASSWORD, event.target.value)}
          />
        </Field>
        <DashboardPasswordRules id={rulesId} password={values.password} />
        {state.fault ? (
          <Notice tone="bad" icon={Warning}>
            {state.fault}
          </Notice>
        ) : null}
        <Button type="submit" isLoading={state.busy}>
          {DASHBOARD_SETUP_ACTION}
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
