import type { DashboardFilterSelectProps } from '@/types/interfaces/dashboard-lists'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'

export function DashboardFilterSelect({
  label,
  value,
  onValueChange,
  options,
}: DashboardFilterSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        aria-label={label}
        className="w-44 max-sm:w-auto max-sm:min-w-36 max-sm:flex-1"
      >
        <SelectValue />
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
