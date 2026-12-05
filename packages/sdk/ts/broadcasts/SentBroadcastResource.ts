import type { BroadcastResource } from '@/ts/broadcasts/BroadcastResource'

export type SentBroadcastResource = BroadcastResource & {
    replayed: boolean
}