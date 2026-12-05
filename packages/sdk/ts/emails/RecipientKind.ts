import type { RECIPIENT_KINDS } from '@/data/constants/Emails'

export type RecipientKind = (typeof RECIPIENT_KINDS)[keyof typeof RECIPIENT_KINDS]