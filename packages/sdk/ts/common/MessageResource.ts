import type { MailService } from '@/ts/common/MailService'
import type { MessageEncryption } from '@/ts/common/MessageEncryption'

export type MessageResource = Record<string, unknown> & {
    encryption?: MessageEncryption
    sentWith?: MailService
    forwardedFrom?: string | null
    verificationCode?: string | null
}