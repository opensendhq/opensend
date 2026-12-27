import { DASHBOARD_AUTOMATION_PAUSE_REASONS } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK } from '@/constants/dashboard-automations'
import type { DashboardAutomationItem } from '@/types/interfaces/dashboard-automations'
import type { DashboardApiAutomationSummary } from '@/types/types/dashboard-api'
import { automationTriggerText } from '@/lib/dashboard-automation-text'
import { dashboardAgo } from '@/lib/dashboard-format'

export const automationWaits = ({
  pausedReason,
}: Pick<DashboardApiAutomationSummary, 'pausedReason'>): boolean =>
  pausedReason === DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT

export const automationRowOf = (
  automation: DashboardApiAutomationSummary,
): DashboardAutomationItem => {
  const stopped =
    automation.pausedReason !== null &&
    automation.pausedReason !== DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL
  return {
    id: automation.id,
    name: automation.name,
    description: automation.description,
    trigger: automationTriggerText(automation.trigger),
    status: automation.status,
    waiting: automationWaits(automation),
    stopped: stopped ? automation.pausedDetail || DASHBOARD_AUTOMATIONS_STOPPED_FALLBACK() : '',
    active: automation.stats.active,
    entered: automation.stats.entered,
    sent: automation.stats.sent,
    lastRun: dashboardAgo(automation.stats.lastRunAt),
  }
}
