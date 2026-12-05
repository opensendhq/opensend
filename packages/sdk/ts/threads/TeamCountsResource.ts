import type { TeamMentionCountResource } from '@/ts/threads/TeamMentionCountResource'
import type { TeamViewCountResource } from '@/ts/threads/TeamViewCountResource'

export type TeamCountsResource = {
    assigned: TeamViewCountResource
    unassigned: TeamViewCountResource
    mentions: TeamMentionCountResource
}