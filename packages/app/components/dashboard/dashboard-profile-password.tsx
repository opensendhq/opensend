import { DashboardPasswordRules } from '@/components/dashboard/dashboard-password-rules'
import {
  DASHBOARD_PROFILE_PASSWORD_ACTION,
  DASHBOARD_PROFILE_PASSWORD_CHANGED_DESCRIPTION,
  DASHBOARD_PROFILE_PASSWORD_CHANGED_TITLE,
  DASHBOARD_PROFILE_PASSWORD_CURRENT,
  DASHBOARD_PROFILE_PASSWORD_FAILED,
  DASHBOARD_PROFILE_PASSWORD_HINT,
  DASHBOARD_PROFILE_PASSWORD_LABEL,
  DASHBOARD_PROFILE_PASSWORD_MISSING,
  DASHBOARD_PROFILE_PASSWORD_NEW,
  DASHBOARD_PROFILE_PASSWORD_NONE,
  DASHBOARD_PROFILE_PASSWORD_SAME,
  DASHBOARD_PROFILE_PASSWORD_TITLE,
  DASHBOARD_PROFILE_PASSWORD_TOO_MANY,
  DASHBOARD_PROFILE_PASSWORD_TOO_MANY_STATUS,
  DASHBOARD_PROFILE_PASSWORD_WEAK,
  DASHBOARD_PROFILE_PASSWORD_WEAK_CODE,
  DASHBOARD_PROFILE_PASSWORD_WRONG,
  DASHBOARD_PROFILE_PASSWORD_WRONG_CODE,
  DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
} from '@/constants/dashboard-profile'
import { Key } from '@phosphor-icons/react'
import { MAX_PASSWORD_LENGTH, PASSWORD_RULES } from '@repo/api/constants/auth'
import { DASHBOARD_CREDENTIAL_PROVIDER } from '@repo/api/constants/dashboard-auth'
import { dashboardAuth, signInOptions, signInProviders } from '@repo/client/lib/dashboard-auth'
import { Button } from '@repo/ui/components/button'
import { Field } from '@repo/ui/components/field'
import { PasswordInput } from '@repo/ui/components/password-input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { toast } from '@repo/ui/lib/toast'
import { useQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { DASHBOARD_PASSWORD_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardProfilePassword() {
  const currentId = useId()
  const nextId = useId()
  const problemId = useId()
  const rulesId = useId()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [problem, setProblem] = useState('')
  const [busy, setBusy] = useState(false)
  const options = useQuery({ queryKey: ['dashboard', 'sign-in-options'], queryFn: signInOptions })
  const withPasswords = options.data?.password === true
  const providers = useQuery({
    queryKey: DASHBOARD_SIGN_IN_PROVIDERS_QUERY,
    queryFn: signInProviders,
    enabled: withPasswords,
  })

  if (!withPasswords || !providers.data) return null

  if (!providers.data.includes(DASHBOARD_CREDENTIAL_PROVIDER)) {
    return (
      <SettingsSection title={DASHBOARD_PROFILE_PASSWORD_TITLE()}>
        <SettingsRow
          label={DASHBOARD_PROFILE_PASSWORD_TITLE()}
          icon={Key}
          value={DASHBOARD_PROFILE_PASSWORD_NONE()}
        />
      </SettingsSection>
    )
  }

  const change = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    if (current === '') {
      setProblem(DASHBOARD_PROFILE_PASSWORD_MISSING())
      return
    }
    const weak =
      next.length > MAX_PASSWORD_LENGTH || PASSWORD_RULES.some((rule) => !rule.satisfiedBy(next))
    if (weak) {
      setProblem(DASHBOARD_PROFILE_PASSWORD_WEAK())
      return
    }
    if (next === current) {
      setProblem(DASHBOARD_PROFILE_PASSWORD_SAME())
      return
    }
    setBusy(true)
    setProblem('')
    void dashboardAuth
      .changePassword({ currentPassword: current, newPassword: next, revokeOtherSessions: true })
      .then(({ error }) => {
        if (!error) {
          setCurrent('')
          setNext('')
          toast.success(DASHBOARD_PROFILE_PASSWORD_CHANGED_TITLE(), {
            description: DASHBOARD_PROFILE_PASSWORD_CHANGED_DESCRIPTION(),
          })
          return
        }
        if (error.status === DASHBOARD_PROFILE_PASSWORD_TOO_MANY_STATUS) {
          setProblem(DASHBOARD_PROFILE_PASSWORD_TOO_MANY())
          return
        }
        if (error.code === DASHBOARD_PROFILE_PASSWORD_WRONG_CODE) {
          setProblem(DASHBOARD_PROFILE_PASSWORD_WRONG())
          return
        }
        setProblem(
          error.code === DASHBOARD_PROFILE_PASSWORD_WEAK_CODE
            ? DASHBOARD_PROFILE_PASSWORD_WEAK()
            : DASHBOARD_PROFILE_PASSWORD_FAILED(),
        )
      })
      .catch(() => setProblem(DASHBOARD_PROFILE_PASSWORD_FAILED()))
      .finally(() => setBusy(false))
  }

  return (
    <SettingsSection title={DASHBOARD_PROFILE_PASSWORD_TITLE()}>
      <SettingsRow
        label={DASHBOARD_PROFILE_PASSWORD_LABEL()}
        icon={Key}
        hint={DASHBOARD_PROFILE_PASSWORD_HINT()}
      >
        <form noValidate className="flex max-w-sm flex-col gap-3" onSubmit={change}>
          <Field label={DASHBOARD_PROFILE_PASSWORD_CURRENT()} htmlFor={currentId} collapseError>
            <PasswordInput
              placeholder={DASHBOARD_PASSWORD_PLACEHOLDER()}
              id={currentId}
              name="current-password"
              autoComplete="current-password"
              data-demo="password-current"
              value={current}
              onChange={(event) => {
                setCurrent(event.target.value)
                setProblem('')
              }}
            />
          </Field>
          <Field
            label={DASHBOARD_PROFILE_PASSWORD_NEW()}
            htmlFor={nextId}
            error={problem}
            errorId={problemId}
            collapseError
          >
            <PasswordInput
              placeholder={DASHBOARD_PASSWORD_PLACEHOLDER()}
              id={nextId}
              name="new-password"
              autoComplete="new-password"
              data-demo="password-new"
              value={next}
              aria-invalid={problem ? true : undefined}
              aria-describedby={`${rulesId} ${problemId}`}
              onChange={(event) => {
                setNext(event.target.value)
                setProblem('')
              }}
            />
          </Field>
          <DashboardPasswordRules id={rulesId} password={next} />
          <Button
            type="submit"
            variant="outline"
            className="self-start"
            data-demo="password-change"
            isLoading={busy}
          >
            {DASHBOARD_PROFILE_PASSWORD_ACTION()}
          </Button>
        </form>
      </SettingsRow>
    </SettingsSection>
  )
}
