import {
  DASHBOARD_API_KEY_ENROLL_KEY_LABEL,
  DASHBOARD_API_KEY_ENROLL_KEY_PLACEHOLDER,
  DASHBOARD_API_KEY_ENROLL_NAME_LABEL,
  DASHBOARD_API_KEY_ENROLL_NAME_PLACEHOLDER,
  DASHBOARD_API_KEY_ENROLL_NOTICE,
} from '@/constants/dashboard-api-key-copy'
import type { DashboardApiKeyEnrollFieldsProps } from '@/types/interfaces/dashboard-live'
import { Info } from '@phosphor-icons/react'
import { FieldError } from '@repo/ui/components/field'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { Notice } from '@repo/ui/components/notice'
import { PasswordInput } from '@repo/ui/components/password-input'
import { useId } from 'react'

export function DashboardApiKeyEnrollFields({
  name,
  token,
  problem,
  onName,
  onToken,
}: DashboardApiKeyEnrollFieldsProps) {
  const nameId = useId()
  const tokenId = useId()
  const problemId = useId()

  return (
    <div className="grid gap-4" data-demo="enroll-key-fields">
      <div className="grid gap-2">
        <Label htmlFor={nameId}>{DASHBOARD_API_KEY_ENROLL_NAME_LABEL()}</Label>
        <Input
          id={nameId}
          value={name}
          onChange={(event) => onName(event.target.value)}
          placeholder={DASHBOARD_API_KEY_ENROLL_NAME_PLACEHOLDER()}
          aria-required
          autoComplete="off"
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={tokenId}>{DASHBOARD_API_KEY_ENROLL_KEY_LABEL()}</Label>
        <PasswordInput
          id={tokenId}
          value={token}
          onChange={(event) => onToken(event.target.value)}
          placeholder={DASHBOARD_API_KEY_ENROLL_KEY_PLACEHOLDER}
          aria-required
          aria-invalid={problem ? true : undefined}
          aria-describedby={problemId}
          autoComplete="off"
          spellCheck={false}
        />
        <FieldError id={problemId} message={problem} collapse />
      </div>
      <Notice icon={Info}>{DASHBOARD_API_KEY_ENROLL_NOTICE()}</Notice>
    </div>
  )
}
