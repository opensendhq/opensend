import type {
  AdminDomainTabs,
  AdminSendTabs,
  AdminSystemMailTabs,
  AdminUserTabs,
  AdminVisitTabs,
  AdminVisitsTabs,
  AdminWorkspaceTabs,
} from '@/types/interfaces/admin-sets'

export type AdminUserTab = AdminUserTabs[keyof AdminUserTabs]

export type AdminWorkspaceTab = AdminWorkspaceTabs[keyof AdminWorkspaceTabs]

export type AdminVisitTab = AdminVisitTabs[keyof AdminVisitTabs]

export type AdminVisitsTab = AdminVisitsTabs[keyof AdminVisitsTabs]

export type AdminSendTab = AdminSendTabs[keyof AdminSendTabs]

export type AdminSystemMailTab = AdminSystemMailTabs[keyof AdminSystemMailTabs]

export type AdminDomainTab = AdminDomainTabs[keyof AdminDomainTabs]
