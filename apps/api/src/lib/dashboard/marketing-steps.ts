import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_SYSTEM_EVENTS,
} from '#api/constants/dashboard-automations'
import type { DashboardMarketingFlow } from '#api/types/interfaces/dashboard-automations'

export const marketingStepOf = ({
  trigger,
  settings,
  steps,
}: DashboardMarketingFlow): string | null =>
  settings.respectUnsubscribes && trigger.event !== DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED
    ? (steps.find((step) => step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL && !step.to)
        ?.id ?? null)
    : null
