import type { MessageEncryptionFormats } from '@/data/constants/Encryption'
import type { SealedRecipient } from '@/ts/emails/SealedRecipient'

export type SealedMessageInput = {
    format: MessageEncryptionFormats['PGP_MIME']
    sealedAt: string
    sealedTo: Array<SealedRecipient>
}