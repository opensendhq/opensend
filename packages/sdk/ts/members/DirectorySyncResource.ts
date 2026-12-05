import type { DirectoryGroup } from '@/ts/members/DirectoryGroup'
import type { DirectorySyncCounts } from '@/ts/members/DirectorySyncCounts'

export type DirectorySyncResource = {
    object: 'directory_sync'
    connected: boolean
    available: boolean
    baseUrl: string
    tokenLast4: string | null
    tokenRotatedAt: string | null
    lastSeenAt: string | null
    connectedAt: string | null
    defaultRoleId: string | null
    users: DirectorySyncCounts
    groups: Array<DirectoryGroup>
}