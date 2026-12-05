import type { EMAIL_SOURCES } from '@/data/constants/Emails'

export type EmailSource = (typeof EMAIL_SOURCES)[keyof typeof EMAIL_SOURCES]