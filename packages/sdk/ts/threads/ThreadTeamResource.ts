import type { TeamMemberResource } from '@/ts/threads/TeamMemberResource'
import type { ThreadAssignmentResource } from '@/ts/threads/ThreadAssignmentResource'

export type ThreadTeamResource = {
    object: 'thread_team'
    threadId: string
    assignment: ThreadAssignmentResource
    commentCount: number
    replying: Array<TeamMemberResource>
    team: Array<TeamMemberResource>
}