import type { EmailResource } from '@/ts/emails/EmailResource'

export type SentEmailResource = EmailResource & {
    replayed: boolean
}