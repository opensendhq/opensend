import type { RECIPIENT_STATUSES } from '@/data/constants/Emails'

export type RecipientStatus = (typeof RECIPIENT_STATUSES)[keyof typeof RECIPIENT_STATUSES]