import type { EmailNotificationCategories } from '@/data/constants/Account'

export type EmailNotificationCategory = EmailNotificationCategories[keyof EmailNotificationCategories]