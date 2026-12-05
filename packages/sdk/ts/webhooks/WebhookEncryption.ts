import type { MessageEncryptionFormat } from '@/ts/common/MessageEncryptionFormat'

export type WebhookEncryption = {
    format: MessageEncryptionFormat
    sealed: boolean
}