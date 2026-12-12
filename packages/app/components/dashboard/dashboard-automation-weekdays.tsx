import {
  DASHBOARD_WEEKDAY_LABELS,
  DASHBOARD_WEEKDAY_SHORT,
  DASHBOARD_WEEK_ORDER,
} from '@/constants/dashboard-automation-text'
import type { DashboardAutomationWeekdaysProps } from '@/types/interfaces/dashboard-automation-editor'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'

export function DashboardAutomationWeekdays({
  label,
  value,
  onChange,
}: DashboardAutomationWeekdaysProps) {
  return (
    <ToggleGroup
      type="multiple"
      variant="chip"
      size="chip"
      value={[...value]}
      onValueChange={(next) => onChange(DASHBOARD_WEEK_ORDER.filter((day) => next.includes(day)))}
      aria-label={label}
      className="flex-wrap justify-start gap-1.5"
    >
      {DASHBOARD_WEEK_ORDER.map((day) => (
        <ToggleGroupItem key={day} value={day} aria-label={DASHBOARD_WEEKDAY_LABELS[day]?.()}>
          {DASHBOARD_WEEKDAY_SHORT[day]?.()}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
