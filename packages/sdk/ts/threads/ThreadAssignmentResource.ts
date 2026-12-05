import type { TeamMemberResource } from '@/ts/threads/TeamMemberResource'

export type ThreadAssignmentResource = {
    object: 'thread_assignment'
    threadId: string
    assignee: TeamMemberResource | null
    assignedBy: TeamMemberResource | null
    assignedAt: string | null
    doneBy: TeamMemberResource | null
    doneAt: string | null
}