import type {
  DashboardBillingEvents,
  DashboardMemberNoticeSwitches,
  DashboardNoticeKinds,
  DashboardNoticeObjects,
  DashboardNoticeSlots,
  DashboardNoticeTabs,
} from '#api/types/interfaces/dashboard-notices'

export type DashboardNoticeKind = DashboardNoticeKinds[keyof DashboardNoticeKinds]

export type DashboardMemberNoticeSwitch =
  DashboardMemberNoticeSwitches[keyof DashboardMemberNoticeSwitches]

export type DashboardNoticeObject = DashboardNoticeObjects[keyof DashboardNoticeObjects]

export type DashboardBillingEvent = DashboardBillingEvents[keyof DashboardBillingEvents]

export type DashboardNoticeSlot = DashboardNoticeSlots[keyof DashboardNoticeSlots]

export type DashboardNoticeTab = DashboardNoticeTabs[keyof DashboardNoticeTabs]
