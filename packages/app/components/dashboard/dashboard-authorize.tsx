import { DashboardSignInFrame } from '@/components/dashboard/dashboard-sign-in-frame'
import {
  DASHBOARD_AUTHORIZE_ACCESS_LABEL,
  DASHBOARD_AUTHORIZE_ALLOW,
  DASHBOARD_AUTHORIZE_BROKEN_DESCRIPTION,
  DASHBOARD_AUTHORIZE_BROKEN_TITLE,
  DASHBOARD_AUTHORIZE_CHOICES,
  DASHBOARD_AUTHORIZE_CODE_HINT,
  DASHBOARD_AUTHORIZE_CODE_LABEL,
  DASHBOARD_AUTHORIZE_CODE_PLACEHOLDER,
  DASHBOARD_AUTHORIZE_DENIED_TITLE,
  DASHBOARD_AUTHORIZE_DENY,
  DASHBOARD_AUTHORIZE_DONE_TITLE,
  DASHBOARD_AUTHORIZE_FRAMED,
  DASHBOARD_AUTHORIZE_LOADING_DESCRIPTION,
  DASHBOARD_AUTHORIZE_LOADING_TITLE,
  DASHBOARD_AUTHORIZE_NOT_ALLOWED,
  DASHBOARD_AUTHORIZE_OUTCOMES,
  DASHBOARD_AUTHORIZE_WORKSPACE_LABEL,
  dashboardAuthorizeDenied,
  dashboardAuthorizeDone,
  dashboardAuthorizeHeading,
  dashboardAuthorizeIntro,
  dashboardAuthorizeNamed,
} from '@/constants/dashboard-authorize'
import {
  DASHBOARD_SIGN_IN_ENTER_KEY,
  DASHBOARD_SIGN_IN_UNREACHABLE,
} from '@/constants/dashboard-sign-in'
import { useDashboardAuthorize } from '@/hooks/use-dashboard-authorize'
import { CheckCircle, Warning } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Kbd } from '@repo/ui/components/kbd'
import { Notice } from '@repo/ui/components/notice'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { Spinner } from '@repo/ui/components/spinner'
import { CHOICE_ROW_CLASS, STATUS_TONES } from '@repo/ui/constants/ui'
import { useId } from 'react'

export function DashboardAuthorize() {
  const workspaceFieldId = useId()
  const codeFieldId = useId()
  const state = useDashboardAuthorize()
  const { view } = state

  if (state.loading) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_AUTHORIZE_LOADING_TITLE}
        description={DASHBOARD_AUTHORIZE_LOADING_DESCRIPTION}
      >
        <Spinner />
      </DashboardSignInFrame>
    )
  }

  if (!view) {
    return (
      <DashboardSignInFrame
        title={DASHBOARD_AUTHORIZE_BROKEN_TITLE}
        description={DASHBOARD_AUTHORIZE_BROKEN_DESCRIPTION}
      >
        {state.unreachable ? (
          <Notice tone={STATUS_TONES.BAD} icon={Warning}>
            {DASHBOARD_SIGN_IN_UNREACHABLE}
          </Notice>
        ) : null}
      </DashboardSignInFrame>
    )
  }

  const who = view.local ? view.client : view.redirectHost

  if (state.outcome) {
    const allowed = state.outcome === DASHBOARD_AUTHORIZE_OUTCOMES.ALLOWED

    return (
      <DashboardSignInFrame
        title={allowed ? DASHBOARD_AUTHORIZE_DONE_TITLE : DASHBOARD_AUTHORIZE_DENIED_TITLE}
        description={allowed ? dashboardAuthorizeDone(who) : dashboardAuthorizeDenied(who)}
      >
        {allowed ? (
          <Notice tone={STATUS_TONES.GOOD} icon={CheckCircle}>
            {dashboardAuthorizeDone(who)}
          </Notice>
        ) : null}
      </DashboardSignInFrame>
    )
  }

  const heading = dashboardAuthorizeHeading(who)
  const intro = dashboardAuthorizeIntro(view.redirectHost, view.local)

  if (state.framed) {
    return (
      <DashboardSignInFrame title={heading} description={intro}>
        <Notice tone={STATUS_TONES.WARN} icon={Warning}>
          {DASHBOARD_AUTHORIZE_FRAMED}
        </Notice>
      </DashboardSignInFrame>
    )
  }

  return (
    <DashboardSignInFrame title={heading} description={intro}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          state.allow()
        }}
      >
        {view.local ? null : (
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            {dashboardAuthorizeNamed(view.client, view.redirectHost)}
          </Notice>
        )}
        {view.workspaces.length > 1 ? (
          <Field label={DASHBOARD_AUTHORIZE_WORKSPACE_LABEL} htmlFor={workspaceFieldId} collapseError>
            <Select value={state.workspaceId} onValueChange={state.setWorkspaceId}>
              <SelectTrigger id={workspaceFieldId} aria-label={DASHBOARD_AUTHORIZE_WORKSPACE_LABEL}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="w-(--radix-select-trigger-width)">
                {view.workspaces.map((workspace) => (
                  <SelectItem key={workspace.id} value={workspace.id}>
                    {workspace.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        ) : null}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">{DASHBOARD_AUTHORIZE_ACCESS_LABEL}</span>
          <RadioGroup
            value={state.access}
            aria-label={DASHBOARD_AUTHORIZE_ACCESS_LABEL}
            onValueChange={(next) => {
              const picked = DASHBOARD_AUTHORIZE_CHOICES.find((choice) => choice.value === next)
              if (picked) state.setAccess(picked.value)
            }}
          >
            {DASHBOARD_AUTHORIZE_CHOICES.map((choice) => (
              <label key={choice.value} className={CHOICE_ROW_CLASS}>
                <RadioGroupItem value={choice.value} className="mt-0.5" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{choice.label}</span>
                  <span className="text-muted-foreground block text-xs">{choice.description}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
        </div>
        {state.confirm ? (
          <Field
            label={DASHBOARD_AUTHORIZE_CODE_LABEL}
            htmlFor={codeFieldId}
            collapseError
          >
            <Input
              id={codeFieldId}
              name="two-factor-code"
              autoComplete="one-time-code"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              placeholder={DASHBOARD_AUTHORIZE_CODE_PLACEHOLDER}
              value={state.code}
              onChange={(event) => state.setCode(event.target.value)}
            />
            <p className="text-muted-foreground mt-1.5 text-xs">{DASHBOARD_AUTHORIZE_CODE_HINT}</p>
          </Field>
        ) : null}
        {state.allowed ? null : (
          <Notice tone={STATUS_TONES.WARN} icon={Warning}>
            {DASHBOARD_AUTHORIZE_NOT_ALLOWED}
          </Notice>
        )}
        {state.problem ? (
          <Notice tone={STATUS_TONES.BAD} icon={Warning}>
            {state.problem}
          </Notice>
        ) : null}
        <div className="flex gap-2">
          <Button type="submit" className="flex-1" isLoading={state.busy} disabled={!state.allowed}>
            {DASHBOARD_AUTHORIZE_ALLOW}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
          <Button type="button" variant="outline" disabled={state.busy} onClick={state.deny}>
            {DASHBOARD_AUTHORIZE_DENY}
          </Button>
        </div>
      </form>
    </DashboardSignInFrame>
  )
}
