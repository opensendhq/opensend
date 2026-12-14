import type {
  DashboardBillingEvents,
  DashboardMemberNoticeSwitches,
  DashboardNoticeKinds,
  DashboardNoticeTabs,
} from '#api/types/interfaces/dashboard-notices'

export type DashboardNoticeKind = DashboardNoticeKinds[keyof DashboardNoticeKinds]

export type DashboardMemberNoticeSwitch =
  DashboardMemberNoticeSwitches[keyof DashboardMemberNoticeSwitches]

export type DashboardBillingEvent = DashboardBillingEvents[keyof DashboardBillingEvents]

export type DashboardNoticeTab = DashboardNoticeTabs[keyof DashboardNoticeTabs]
