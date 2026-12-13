import type { ProfileResource } from '@/ts/profiles/ProfileResource'

export type CreatedProfileResource = ProfileResource & {
    replayed: boolean
}