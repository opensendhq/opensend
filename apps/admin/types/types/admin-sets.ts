import type {
  AdminDomainTabs,
  AdminUserTabs,
  AdminVisitTabs,
  AdminWorkspaceTabs,
} from '@/types/interfaces/admin-sets'

export type AdminUserTab = AdminUserTabs[keyof AdminUserTabs]

export type AdminWorkspaceTab = AdminWorkspaceTabs[keyof AdminWorkspaceTabs]

export type AdminVisitTab = AdminVisitTabs[keyof AdminVisitTabs]

export type AdminDomainTab = AdminDomainTabs[keyof AdminDomainTabs]
