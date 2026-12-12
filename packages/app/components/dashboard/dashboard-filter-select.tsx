import type { DashboardFilterSelectProps } from '@/types/interfaces/dashboard-lists'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { CONTROL_TRIGGER_WIDTHS } from '@repo/ui/constants/ui'

export function DashboardFilterSelect({
  label,
  value,
  onValueChange,
  options,
  custom,
}: DashboardFilterSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange} custom={custom}>
      <SelectTrigger aria-label={label} width={CONTROL_TRIGGER_WIDTHS.FILTER}>
        <SelectValue>{options.find((option) => option.value === value)?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
