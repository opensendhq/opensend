import { DashboardAutomationConditionList } from '@/components/dashboard/dashboard-automation-condition-list'
import { DashboardAutomationFieldFrame } from '@/components/dashboard/dashboard-automation-field-frame'
import type { DashboardAutomationConditionsProps } from '@/types/interfaces/dashboard-automation-editor'

export function DashboardAutomationConditions({
  label,
  hint,
  conditions,
  match,
  scope,
  options,
  onChange,
}: DashboardAutomationConditionsProps) {
  return (
    <DashboardAutomationFieldFrame label={label} hint={hint}>
      <DashboardAutomationConditionList
        conditions={conditions}
        match={match}
        scope={scope}
        options={options}
        onChange={onChange}
      />
    </DashboardAutomationFieldFrame>
  )
}
