import type { ProfileLimitsInput } from '@/ts/profiles/ProfileLimitsInput'

export type ProfileCreate = {
    name: string
    externalId?: string | null
    limits?: ProfileLimitsInput
}