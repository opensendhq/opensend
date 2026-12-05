import type { MESSAGE_ENCRYPTION_PART_ROLES } from '@/data/constants/Encryption'

export type MessageEncryptionPartRole = (typeof MESSAGE_ENCRYPTION_PART_ROLES)[keyof typeof MESSAGE_ENCRYPTION_PART_ROLES]