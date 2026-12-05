import type { Permission } from '@/ts/common/Permission'

export type PermissionResource = {
    object: 'permission'
    id: Permission
    label: string
    group: string
    scope: boolean
}