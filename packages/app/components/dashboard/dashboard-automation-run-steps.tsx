import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_EDITOR_OUTCOME_TONES,
  DASHBOARD_EDITOR_RUN_NO_STEPS,
} from '@/constants/dashboard-automation-editor'
import { DASHBOARD_EDITOR_RUN_OPEN_EMAIL } from '@/constants/dashboard-automation-editor-copy'
import { DASHBOARD_STEP_KIND_LABELS } from '@/constants/dashboard-automation-text'
import { editorRunStepText } from '@/lib/dashboard-automation-editor-runs'
import { dashboardMoment } from '@/lib/dashboard-format'
import type { DashboardAutomationRunStepsProps } from '@/types/interfaces/dashboard-automation-editor'
import { ArrowRight, ListChecks } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { Timeline } from '@repo/ui/components/timeline'
import { Link } from 'react-router'

export function DashboardAutomationRunSteps({ steps }: DashboardAutomationRunStepsProps) {
  if (steps.length === 0) {
    return (
      <EmptySlot
        framed
        size={EMPTY_SLOT_SIZES.COMPACT}
        icon={ListChecks}
        title={DASHBOARD_EDITOR_RUN_NO_STEPS()}
      />
    )
  }

  return (
    <Timeline
      items={steps.map((step) => ({
        id: [step.id, step.outcome, step.at].join(':'),
        title: step.name || DASHBOARD_STEP_KIND_LABELS[step.kind]?.(),
        time: dashboardMoment(step.at),
        tone: DASHBOARD_EDITOR_OUTCOME_TONES[step.outcome],
        description: (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{editorRunStepText(step)}</span>
            {step.emailId ? (
              <Button asChild variant="outline" size="tiny">
                <Link
                  to={dashboardPath(DASHBOARD_SCREENS.EMAIL, step.emailId)}
                  className="no-underline"
                >
                  {DASHBOARD_EDITOR_RUN_OPEN_EMAIL()}
                  <ArrowRight />
                </Link>
              </Button>
            ) : null}
          </span>
        ),
      }))}
    />
  )
}
