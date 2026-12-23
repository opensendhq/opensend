import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import { DASHBOARD_PASSWORD_RESET_FORGOT } from '@/constants/dashboard-password-reset'
import {
  DASHBOARD_SIGN_IN_ANOTHER_ACCOUNT,
  DASHBOARD_SIGN_IN_ANOTHER_ADDRESS,
  DASHBOARD_SIGN_IN_BACKUP_LABEL,
  DASHBOARD_SIGN_IN_BACKUP_PLACEHOLDER,
  DASHBOARD_SIGN_IN_CHECKING_DESCRIPTION,
  DASHBOARD_SIGN_IN_CHECKING_TITLE,
  DASHBOARD_SIGN_IN_CODE_INSTEAD,
  DASHBOARD_SIGN_IN_CODE_TITLE,
  DASHBOARD_SIGN_IN_DESCRIPTION,
  DASHBOARD_SIGN_IN_ENTER_KEY,
  DASHBOARD_SIGN_IN_HEADING,
  DASHBOARD_SIGN_IN_LOST,
  DASHBOARD_SIGN_IN_PASSWORD_HEADING,
  DASHBOARD_SIGN_IN_OFF,
  DASHBOARD_SIGN_IN_PASSWORD_ACTION,
  DASHBOARD_SIGN_IN_PASSWORD_DESCRIPTION,
  DASHBOARD_SIGN_IN_PASSWORD_LABEL,
  DASHBOARD_SIGN_IN_PASSWORD_TITLE,
  DASHBOARD_SIGN_IN_PROVIDERS,
  DASHBOARD_SIGN_IN_RULE_CLASS,
  DASHBOARD_SIGN_IN_SECOND_LABEL,
  DASHBOARD_SIGN_IN_SECOND_TITLE,
  DASHBOARD_SIGN_IN_STEPS,
  DASHBOARD_SIGN_IN_UNREACHABLE,
  DASHBOARD_SIGN_IN_USE_APP,
  DASHBOARD_SIGN_IN_USE_BACKUP,
  dashboardSignInBackupDescription,
  dashboardSignInLocalNote,
  dashboardSignInCodeDescription,
  dashboardSignInPasswordDescription,
  dashboardSignInSecondDescription,
} from '@/constants/dashboard-sign-in'
import { useDashboardSignIn } from '@/hooks/use-dashboard-sign-in'
import { Warning } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { BotCheck } from '@repo/ui/components/bot-check'
import { Button } from '@repo/ui/components/button'
import { ProviderMark } from '@repo/ui/components/provider-mark'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { PasswordInput } from '@repo/ui/components/password-input'
import { DASHBOARD_PASSWORD_PLACEHOLDER } from '@/constants/dashboard-placeholders'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { OtpCodeInput } from '@repo/ui/components/otp-code-input'
import { RichText } from '@repo/ui/components/rich-text'
import { siteAbsolute } from '@/lib/site-data'
import { Spinner } from '@repo/ui/components/spinner'
import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'

export function DashboardSignIn() {
  const emailId = useId()
  const passwordId = useId()
  const backupId = useId()
  const problemId = useId()
  const submit = useRef<HTMLButtonElement>(null)
  const state = useDashboardSignIn()
  const { options, prefilled, attempt } = state
  const coding = state.step === DASHBOARD_SIGN_IN_STEPS.CODE
  const byPassword = state.step === DASHBOARD_SIGN_IN_STEPS.PASSWORD
  const second = state.step === DASHBOARD_SIGN_IN_STEPS.SECOND

  useEffect(() => {
    if (coding && prefilled) submit.current?.focus()
  }, [coding, prefilled, attempt])

  const withPassword = options?.password === true
  const mailOff = options !== undefined && !options.email
  const closed = mailOff && !withPassword && !options.google && !options.github
  const emailOff = mailOff && !withPassword
  const providers = withPassword
    ? DASHBOARD_SIGN_IN_PROVIDERS.filter((entry) => options[entry.id])
    : DASHBOARD_SIGN_IN_PROVIDERS
  const intro =
    withPassword && providers.length === 0
      ? DASHBOARD_SIGN_IN_PASSWORD_DESCRIPTION()
      : DASHBOARD_SIGN_IN_DESCRIPTION()

  if (state.checking) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_SIGN_IN_CHECKING_TITLE()}
        description={DASHBOARD_SIGN_IN_CHECKING_DESCRIPTION()}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  const address = state.email.trim().toLowerCase()
  const heading = second
    ? DASHBOARD_SIGN_IN_SECOND_TITLE()
    : coding
      ? DASHBOARD_SIGN_IN_CODE_TITLE()
      : byPassword
        ? DASHBOARD_SIGN_IN_PASSWORD_TITLE()
        : withPassword
          ? DASHBOARD_SIGN_IN_PASSWORD_HEADING()
          : DASHBOARD_SIGN_IN_HEADING()
  const lead = second
    ? state.byBackup
      ? dashboardSignInBackupDescription(state.account)
      : dashboardSignInSecondDescription(state.account)
    : coding
      ? dashboardSignInCodeDescription(address, options?.invitedOnly === true)
      : byPassword
        ? dashboardSignInPasswordDescription(address)
        : intro
  const passwordField = (
    <Field
      label={DASHBOARD_SIGN_IN_PASSWORD_LABEL()}
      htmlFor={passwordId}
      error={state.problem}
      errorId={problemId}
      collapseError
    >
      <PasswordInput
        id={passwordId}
        placeholder={DASHBOARD_PASSWORD_PLACEHOLDER()}
        name="password"
        autoComplete="current-password"
        autoFocus={byPassword}
        value={state.password}
        aria-invalid={state.problem ? true : undefined}
        aria-describedby={problemId}
        onChange={(event) => state.setPassword(event.target.value)}
      />
    </Field>
  )

  return (
    <DashboardSignInFrame
      title={heading}
      description={lead}
      back={
        second
          ? { label: DASHBOARD_SIGN_IN_ANOTHER_ACCOUNT(), onClick: state.leaveSecond, disabled: state.busy }
          : coding || byPassword
            ? { label: DASHBOARD_SIGN_IN_ANOTHER_ADDRESS(), onClick: state.startAgain }
            : undefined
      }
    >
      <div role="alert" className="flex flex-col gap-2 empty:hidden">
        {state.unreachable ? (
          <Notice tone="bad" icon={Warning}>
            {DASHBOARD_SIGN_IN_UNREACHABLE()}
          </Notice>
        ) : null}
        {closed ? (
          <Notice tone="warn" icon={Warning}>
            {DASHBOARD_SIGN_IN_OFF()}
          </Notice>
        ) : null}
        {state.fault ? (
          <Notice tone="bad" icon={Warning}>
            {state.fault}
          </Notice>
        ) : null}
      </div>

      {second ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            state.confirmSecond()
          }}
        >
          {state.byBackup ? (
            <Field
              label={DASHBOARD_SIGN_IN_BACKUP_LABEL()}
              htmlFor={backupId}
              error={state.problem}
              errorId={problemId}
              collapseError
            >
              <Input
                key={attempt}
                id={backupId}
                name="backup-code"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
                placeholder={DASHBOARD_SIGN_IN_BACKUP_PLACEHOLDER}
                value={state.second}
                aria-invalid={state.problem ? true : undefined}
                aria-describedby={problemId}
                onChange={(event) => state.setSecond(event.target.value)}
              />
            </Field>
          ) : (
            <>
              <OtpCodeInput
                key={attempt}
                value={state.second}
                onChange={state.setSecond}
                onComplete={(code) => state.confirmSecond(code)}
                autoFocus
                label={DASHBOARD_SIGN_IN_SECOND_LABEL()}
              />
              {state.problem ? (
                <p role="alert" className="text-destructive text-support leading-5">
                  {state.problem}
                </p>
              ) : null}
            </>
          )}
          <Button type="submit" isLoading={state.busy}>
            {m['dashboard.signIn.signIn']()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="quiet"
              size="sm"
              disabled={state.busy}
              onClick={() => state.setByBackup(!state.byBackup)}
            >
              {state.byBackup ? DASHBOARD_SIGN_IN_USE_APP() : DASHBOARD_SIGN_IN_USE_BACKUP()}
            </Button>
          </div>
          {state.byBackup ? (
            <p className="text-muted-foreground text-support leading-5">
              {DASHBOARD_SIGN_IN_LOST()}
            </p>
          ) : null}
        </form>
      ) : coding ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            state.confirmCode()
          }}
        >
          {state.localCode ? (
            <Notice>{dashboardSignInLocalNote(state.localCode)}</Notice>
          ) : null}
          <OtpCodeInput
            key={attempt}
            value={state.code}
            onChange={state.setCode}
            onComplete={prefilled ? undefined : (code) => state.confirmCode(code)}
            autoFocus={!prefilled}
            label={m['dashboard.signIn.signInCode']()}
          />
          {state.problem ? (
            <p role="alert" className="text-destructive text-support leading-5">
              {state.problem}
            </p>
          ) : null}
          <Button ref={submit} type="submit" isLoading={state.busy}>
            {m['dashboard.signIn.signIn2']()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="quiet"
              size="sm"
              disabled={state.busy || state.waitSeconds > 0}
              onClick={state.askForCode}
            >
              {state.waitSeconds > 0
                ? m['dashboard.signIn.sendAgainIn']({ waitSeconds: state.waitSeconds })
                : m['dashboard.signIn.sendAgain']()}
            </Button>
          </div>
        </form>
      ) : byPassword ? (
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            state.signInWithPassword()
          }}
        >
          {passwordField}
          <Button type="submit" isLoading={state.busy}>
            {DASHBOARD_SIGN_IN_PASSWORD_ACTION()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
        </form>
      ) : (
        <>
          <div className="flex flex-col gap-2 empty:hidden">
            {providers.map((entry) => (
              <Button
                key={entry.id}
                type="button"
                variant="outline"
                disabled={state.busy}
                onClick={() => state.continueWith(entry.id)}
              >
                <ProviderMark provider={entry.id} />
                {entry.label()}
              </Button>
            ))}
            {state.notice ? (
              <p role="status" className="text-muted-foreground text-support leading-5">
                {state.notice}
              </p>
            ) : null}
          </div>
          {providers.length > 0 ? (
            <div
              aria-hidden
              className="text-muted-foreground flex items-center gap-3 text-xs"
            >
              <span className={DASHBOARD_SIGN_IN_RULE_CLASS} />
              {m['dashboard.signIn.or']()}
              <span className={DASHBOARD_SIGN_IN_RULE_CLASS} />
            </div>
          ) : null}
          <form
            noValidate
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              if (withPassword) state.signInWithPassword()
              else state.askForCode()
            }}
          >
            <Field
              label={m['dashboard.signIn.email']()}
              htmlFor={emailId}
              error={withPassword ? undefined : state.problem}
              errorId={withPassword ? undefined : problemId}
              collapseError
            >
              <Input
                id={emailId}
                type="email"
                name="email"
                autoComplete="email"
                autoFocus
                placeholder={m['dashboard.signIn.nameExampleCom']()}
                value={state.email}
                disabled={emailOff}
                aria-invalid={state.problem ? true : undefined}
                aria-describedby={problemId}
                onChange={(event) => state.setEmail(event.target.value)}
              />
            </Field>
            {withPassword ? passwordField : null}
            <Button type="submit" isLoading={state.busy} disabled={emailOff}>
              {withPassword ? DASHBOARD_SIGN_IN_PASSWORD_ACTION() : m['dashboard.signIn.continueWithEmail']()}
              <Kbd
                aria-hidden
                keys={DASHBOARD_SIGN_IN_ENTER_KEY}
                tone="inverted"
                className="hidden sm:inline-flex"
              />
            </Button>
            {withPassword && !mailOff ? (
              <Button
                type="button"
                variant="quiet"
                size="sm"
                disabled={state.busy}
                onClick={state.askForCode}
              >
                {DASHBOARD_SIGN_IN_CODE_INSTEAD()}
              </Button>
            ) : null}
            {withPassword && !mailOff ? (
              <Button asChild variant="quiet" size="sm">
                <Link to={APP_PATHS.DASHBOARD_PASSWORD_RESET} className="no-underline">
                  {DASHBOARD_PASSWORD_RESET_FORGOT()}
                </Link>
              </Button>
            ) : null}
          </form>
          {options?.terms ? (
            <p className="text-muted-foreground text-xs leading-5 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">
              <RichText
                text={m['dashboard.signIn.agreement']()}
                links={{
                  terms: siteAbsolute(APP_PATHS.TERMS) ?? APP_PATHS.TERMS,
                  privacy: siteAbsolute(APP_PATHS.PRIVACY) ?? APP_PATHS.PRIVACY,
                }}
              />
            </p>
          ) : null}
        </>
      )}
      {state.botCheck ? (
        <BotCheck siteKey={state.botCheck} round={state.botRound} onToken={state.setBotToken} />
      ) : null}
    </DashboardSignInFrame>
  )
}
