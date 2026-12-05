import type { Permission } from '@/ts/common/Permission'

export type RoleCreate = {
    name: string
    description?: string
    permissions: Array<Permission>
}