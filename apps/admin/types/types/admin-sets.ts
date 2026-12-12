import type {
  AdminDomainTabs,
  AdminUserTabs,
  AdminVisitTabs,
  AdminVisitsTabs,
  AdminSendTabs,
  AdminWorkspaceTabs,
} from '@/types/interfaces/admin-sets'

export type AdminUserTab = AdminUserTabs[keyof AdminUserTabs]

export type AdminWorkspaceTab = AdminWorkspaceTabs[keyof AdminWorkspaceTabs]

export type AdminVisitTab = AdminVisitTabs[keyof AdminVisitTabs]

export type AdminVisitsTab = AdminVisitsTabs[keyof AdminVisitsTabs]

export type AdminSendTab = AdminSendTabs[keyof AdminSendTabs]

export type AdminDomainTab = AdminDomainTabs[keyof AdminDomainTabs]
