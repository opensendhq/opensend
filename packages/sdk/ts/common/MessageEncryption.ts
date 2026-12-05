import type { MessageEncryptionFormat } from '@/ts/common/MessageEncryptionFormat'
import type { MessageEncryptionPartRole } from '@/ts/common/MessageEncryptionPartRole'

export type MessageEncryption = {
    format: MessageEncryptionFormat
    detectedAt: string
    rawRetained: boolean
    parts?: Array<{ index: number, attachmentId: string, role: MessageEncryptionPartRole }>
}