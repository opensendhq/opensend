import type { BuiltinRole } from '@/ts/common/BuiltinRole'
import type { Permission } from '@/ts/common/Permission'

export type RoleResource = {
    object: 'role'
    id: string
    name: string
    description: string | null
    permissions: Array<Permission>
    builtin: BuiltinRole | null
    editable: boolean
    deletable: boolean
    members: number
    apiKeys: number
    createdAt: string
    updatedAt: string
}