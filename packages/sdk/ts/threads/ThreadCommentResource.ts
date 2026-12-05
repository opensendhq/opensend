import type { TeamMemberResource } from '@/ts/threads/TeamMemberResource'

export type ThreadCommentResource = {
    object: 'thread_comment'
    id: string
    threadId: string
    author: TeamMemberResource | null
    body: string
    mentions: Array<TeamMemberResource>
    createdAt: string
    editedAt: string | null
}