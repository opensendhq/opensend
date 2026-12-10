import type {
  DashboardBillingEvents,
  DashboardNoticeKinds,
  DashboardNoticeSlots,
  DashboardNoticeTabs,
} from '#api/types/interfaces/dashboard-notices'

export type DashboardNoticeKind = DashboardNoticeKinds[keyof DashboardNoticeKinds]

export type DashboardBillingEvent = DashboardBillingEvents[keyof DashboardBillingEvents]

export type DashboardNoticeSlot = DashboardNoticeSlots[keyof DashboardNoticeSlots]

export type DashboardNoticeTab = DashboardNoticeTabs[keyof DashboardNoticeTabs]
