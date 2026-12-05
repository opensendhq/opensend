import type { WorkspaceResource } from '@/ts/workspaces/WorkspaceResource'

export type WorkspaceListResource = {
    object: 'list'
    data: Array<WorkspaceResource>
    activeWorkspaceId: string | null
    primaryWorkspaceId: string | null
}