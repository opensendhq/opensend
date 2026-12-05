import type { Permission } from '@/ts/common/Permission'

export type RolePatch = {
    name?: string
    description?: string | null
    permissions?: Array<Permission>
}