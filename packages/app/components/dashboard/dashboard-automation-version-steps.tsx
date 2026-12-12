import { DASHBOARD_EDITOR_STEP_LOOKS } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_VERSION_NO_STEPS,
  DASHBOARD_EDITOR_VERSION_STEPS,
} from '@/constants/dashboard-automation-editor-copy'
import { useDashboardAutomationLists } from '@/hooks/use-dashboard-automation-lists'
import { automationStepText, editorStepTitle } from '@/lib/dashboard-automation-editor'
import type { DashboardAutomationVersionStepsProps } from '@/types/interfaces/dashboard-automation-editor'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { IconTile } from '@repo/ui/components/icon-tile'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'

export function DashboardAutomationVersionSteps({
  steps,
  label,
}: DashboardAutomationVersionStepsProps) {
  const lists = useDashboardAutomationLists(steps)
  if (steps.length === 0) {
    return <EmptySlot size={EMPTY_SLOT_SIZES.COMPACT} title={DASHBOARD_EDITOR_VERSION_NO_STEPS()} />
  }
  return (
    <ol aria-label={label ?? DASHBOARD_EDITOR_VERSION_STEPS()} className="grid gap-2">
      {steps.map((step) => (
        <li key={step.id} className="bg-card flex items-center gap-2.5 rounded-lg border p-2.5">
          <IconTile icon={DASHBOARD_EDITOR_STEP_LOOKS[step.kind].icon} size="md" />
          <span className="min-w-0 flex-1">
            <span className="text-support block truncate font-medium">{editorStepTitle(step)}</span>
            <span className="text-muted-foreground block truncate text-xs">
              {automationStepText(step, lists.names)}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
