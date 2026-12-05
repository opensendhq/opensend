import type { AudienceResource } from '@/ts/audiences/AudienceResource'

export type EmptiedAudienceResource = AudienceResource & {
    removed: number
}