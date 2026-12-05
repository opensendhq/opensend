import type { EmailNotificationCategory } from '@/ts/account/EmailNotificationCategory'

export type EmailNotificationSetting = {
    category: EmailNotificationCategory
    label: string
    description: string
    required: boolean
    enabled: boolean
}