import type { EmailNotificationSetting } from '@/ts/account/EmailNotificationSetting'

export type NotificationSettingsResource = {
    object: 'notification_settings'
    email: Array<EmailNotificationSetting>
    mutedWorkspaces: Array<string>
}