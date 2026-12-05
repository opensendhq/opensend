import type { BroadcastRecipientResource } from '@/ts/broadcasts/BroadcastRecipientResource'

export type BroadcastRecipientContentResource = BroadcastRecipientResource & {
    subject: string
    html: string | null
    text: string | null
}