import type { DirectorySyncResource } from '@/ts/members/DirectorySyncResource'

export type DirectorySyncTokenResource = {
    object: 'directory_sync_token'
    token: string
    status: DirectorySyncResource
}