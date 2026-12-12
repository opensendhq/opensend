import type { AdminTimeKinds } from '@/types/interfaces/admin-sets'

export type AdminQuery = Record<string, string | number | undefined>

export type AdminLabels = Record<string, () => string>

export type AdminTimeKind = AdminTimeKinds[keyof AdminTimeKinds]

export type AdminListWindow = {
  limit: number
  offset: number
}
