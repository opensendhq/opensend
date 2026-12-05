import type { SenderAvatarKind } from '@/ts/senders/SenderAvatarKind'

export type SenderProfileResource = {
    object: 'sender_profile'
    domain: string
    about: string
    avatarUrl: string | null
    avatarKind: SenderAvatarKind
    updatedAt: string
}