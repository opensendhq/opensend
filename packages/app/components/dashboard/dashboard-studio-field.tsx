import { DashboardStudioRow } from '@/components/dashboard/dashboard-studio-row'
import { DASHBOARD_STUDIO_INPUT_CLASS } from '@/constants/dashboard-studio'
import type { DashboardStudioFieldProps } from '@/types/interfaces/dashboard-studio'
import { Input } from '@repo/ui/components/input'
import { useId } from 'react'

export function DashboardStudioField({
  label,
  value,
  onValueChange,
  placeholder,
  maxLength,
  invalid,
}: DashboardStudioFieldProps) {
  const id = useId()

  return (
    <DashboardStudioRow label={label} htmlFor={id}>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        aria-invalid={invalid || undefined}
        className={DASHBOARD_STUDIO_INPUT_CLASS}
        onChange={(event) => onValueChange(event.target.value)}
      />
    </DashboardStudioRow>
  )
}
