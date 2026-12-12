import { DashboardPasswordRules } from '@/components/dashboard/dashboard-password-rules'
import {
  DASHBOARD_SETUP_CODE_HINT,
  DASHBOARD_SETUP_CODE_LABEL,
  DASHBOARD_SETUP_COMPANY_HINT,
  DASHBOARD_SETUP_COMPANY_LABEL,
  DASHBOARD_SETUP_EMAIL_LABEL,
  DASHBOARD_SETUP_FIELDS,
  DASHBOARD_SETUP_NAME_HINT,
  DASHBOARD_SETUP_NAME_LABEL,
  DASHBOARD_SETUP_PASSWORD_LABEL,
} from '@/constants/dashboard-setup'
import type { DashboardSetupInputsProps } from '@/types/interfaces/dashboard-setup'
import { Field } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { PasswordInput } from '@repo/ui/components/password-input'
import { useId } from 'react'
import { DASHBOARD_COMPANY_PLACEHOLDER, DASHBOARD_EMAIL_PLACEHOLDER, DASHBOARD_PASSWORD_PLACEHOLDER, DASHBOARD_PERSON_NAME_PLACEHOLDER, DASHBOARD_SETUP_CODE_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardSetupInputs({
  values,
  problems,
  autoFocus,
  onChange,
}: DashboardSetupInputsProps) {
  const codeId = useId()
  const companyId = useId()
  const nameId = useId()
  const emailId = useId()
  const passwordId = useId()
  const problemId = useId()
  const rulesId = useId()

  return (
    <div className="flex flex-col gap-3" data-demo="setup-fields">
      <Field
        label={DASHBOARD_SETUP_CODE_LABEL()}
        hint={DASHBOARD_SETUP_CODE_HINT()}
        htmlFor={codeId}
        error={problems.code}
        collapseError
      >
        <Input
          placeholder={DASHBOARD_SETUP_CODE_PLACEHOLDER()}
          id={codeId}
          name="setup-code"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={autoFocus && !values.code}
          value={values.code}
          aria-invalid={problems.code ? true : undefined}
          onChange={(event) => onChange(DASHBOARD_SETUP_FIELDS.CODE, event.target.value)}
        />
      </Field>
      <Field
        label={DASHBOARD_SETUP_COMPANY_LABEL()}
        hint={DASHBOARD_SETUP_COMPANY_HINT()}
        htmlFor={companyId}
        error={problems.company}
        collapseError
      >
        <Input
          placeholder={DASHBOARD_COMPANY_PLACEHOLDER()}
          id={companyId}
          name="organization"
          autoComplete="organization"
          autoFocus={autoFocus && Boolean(values.code)}
          value={values.company}
          aria-invalid={problems.company ? true : undefined}
          onChange={(event) => onChange(DASHBOARD_SETUP_FIELDS.COMPANY, event.target.value)}
        />
      </Field>
      <Field
        label={DASHBOARD_SETUP_NAME_LABEL()}
        hint={DASHBOARD_SETUP_NAME_HINT()}
        htmlFor={nameId}
        collapseError
      >
        <Input
          placeholder={DASHBOARD_PERSON_NAME_PLACEHOLDER()}
          id={nameId}
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={(event) => onChange(DASHBOARD_SETUP_FIELDS.NAME, event.target.value)}
        />
      </Field>
      <Field
        label={DASHBOARD_SETUP_EMAIL_LABEL()}
        htmlFor={emailId}
        error={problems.email}
        collapseError
      >
        <Input
          placeholder={DASHBOARD_EMAIL_PLACEHOLDER()}
          id={emailId}
          type="email"
          name="email"
          autoComplete="username"
          value={values.email}
          aria-invalid={problems.email ? true : undefined}
          onChange={(event) => onChange(DASHBOARD_SETUP_FIELDS.EMAIL, event.target.value)}
        />
      </Field>
      <Field
        label={DASHBOARD_SETUP_PASSWORD_LABEL()}
        htmlFor={passwordId}
        error={problems.password}
        errorId={problemId}
        collapseError
      >
        <PasswordInput
          placeholder={DASHBOARD_PASSWORD_PLACEHOLDER()}
          id={passwordId}
          name="password"
          autoComplete="new-password"
          value={values.password}
          aria-invalid={problems.password ? true : undefined}
          aria-describedby={`${rulesId} ${problemId}`}
          onChange={(event) => onChange(DASHBOARD_SETUP_FIELDS.PASSWORD, event.target.value)}
        />
      </Field>
      <DashboardPasswordRules id={rulesId} password={values.password} />
    </div>
  )
}
