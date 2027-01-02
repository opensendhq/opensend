import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingEvents,
  DashboardMemberNoticeSwitches,
  DashboardNoticeKinds,
  DashboardNoticeOutcomes,
  DashboardNoticeRow,
  DashboardNoticeTabs,
  DashboardNoticeViews,
} from '#api/types/interfaces/dashboard-notices'

export type DashboardNoticeKind = DashboardNoticeKinds[keyof DashboardNoticeKinds]

export type DashboardMemberNoticeSwitch =
  DashboardMemberNoticeSwitches[keyof DashboardMemberNoticeSwitches]

export type DashboardBillingEvent = DashboardBillingEvents[keyof DashboardBillingEvents]

export type DashboardNoticeTab = DashboardNoticeTabs[keyof DashboardNoticeTabs]

export type DashboardNoticeView = DashboardNoticeViews[keyof DashboardNoticeViews]

export type DashboardNoticeOutcome = DashboardNoticeOutcomes[keyof DashboardNoticeOutcomes]

export type DashboardReminderTold = (
  store: DashboardStore,
  ports: DashboardPorts,
  reminder: DashboardNoticeRow,
) => Promise<boolean>
