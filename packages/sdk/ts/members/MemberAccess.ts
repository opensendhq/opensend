import type { MEMBER_ACCESS_LEVELS } from '@/data/constants/Members'

export type MemberAccess = (typeof MEMBER_ACCESS_LEVELS)[keyof typeof MEMBER_ACCESS_LEVELS]