import type { ProfileLimits } from '@/ts/profiles/ProfileLimits'

export type ProfileResource = {
    object: 'profile'
    id: string
    name: string
    externalId: string | null
    paused: boolean
    pausedAt: string | null
    suspended: boolean
    limits: ProfileLimits
    sentThisMonth: number
    createdAt: string
    updatedAt: string
}