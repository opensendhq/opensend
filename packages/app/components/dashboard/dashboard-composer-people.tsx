import type { DashboardComposerPeopleProps } from '@/types/interfaces/dashboard-composer'
import { DashboardComposerRow } from '@/components/dashboard/dashboard-composer-row'
import { DASHBOARD_EMAIL_PLACEHOLDER } from '@/constants/dashboard-placeholders'
import { DASHBOARD_RECIPIENT_LABELS } from '@/constants/dashboard-composer'
import { TokenInput } from '@repo/ui/components/token-input'
import { m } from '@repo/messages/paraglide/messages'
import { recipientsIn } from '@/lib/dashboard-recipients'
import { useId } from 'react'

export function DashboardComposerPeople({
  field,
  values,
  text,
  onChange,
  problem,
  problemId,
  disabled,
  autoFocus,
  trailing,
}: DashboardComposerPeopleProps) {
  const id = useId()
  const label = DASHBOARD_RECIPIENT_LABELS[field]()
  const invalid = problem?.part === field

  return (
    <DashboardComposerRow label={label} htmlFor={id} trailing={trailing}>
      <TokenInput
        id={id}
        values={values}
        text={text}
        onChange={onChange}
        read={recipientsIn}
        label={label}
        placeholder={DASHBOARD_EMAIL_PLACEHOLDER()}
        removeLabel={(value) => m['dashboard.composer.removePerson']({ value })}
        invalid={invalid}
        describedBy={invalid ? problemId : undefined}
        disabled={disabled}
        autoFocus={autoFocus}
      />
    </DashboardComposerRow>
  )
}
