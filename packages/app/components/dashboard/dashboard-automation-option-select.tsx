import { DASHBOARD_EDITOR_MISSING_OPTION } from '@/constants/dashboard-automation-editor'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import type { DashboardAutomationOptionSelectProps } from '@/types/interfaces/dashboard-automation-editor'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'

export function DashboardAutomationOptionSelect({
  id,
  label,
  value,
  options,
  none,
  placeholder,
  onChange,
}: DashboardAutomationOptionSelectProps) {
  const known = value === '' || options.some((option) => option.value === value)
  const shown = known
    ? options
    : [{ value, label: value, description: DASHBOARD_EDITOR_MISSING_OPTION() }, ...options]

  return (
    <Select
      value={value === '' && none !== undefined ? DASHBOARD_FIELD_NONE : value}
      onValueChange={(next) => onChange(next === DASHBOARD_FIELD_NONE ? '' : next)}
    >
      <SelectTrigger id={id} aria-label={label} className="w-full min-w-0">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {none === undefined ? null : <SelectItem value={DASHBOARD_FIELD_NONE}>{none}</SelectItem>}
        {shown.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            description={option.description || undefined}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
