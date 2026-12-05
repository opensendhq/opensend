import type { MESSAGE_ENCRYPTION_FORMATS } from '@/data/constants/Encryption'

export type MessageEncryptionFormat = (typeof MESSAGE_ENCRYPTION_FORMATS)[keyof typeof MESSAGE_ENCRYPTION_FORMATS]