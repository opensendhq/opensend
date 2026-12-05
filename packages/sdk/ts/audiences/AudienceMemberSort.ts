import type { AUDIENCE_MEMBER_SORTS } from '@/data/constants/Audiences'

export type AudienceMemberSort = (typeof AUDIENCE_MEMBER_SORTS)[keyof typeof AUDIENCE_MEMBER_SORTS]