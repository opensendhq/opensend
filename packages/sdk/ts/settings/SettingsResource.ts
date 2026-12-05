import type { AttachmentDeliveryMode } from '@/ts/emails/AttachmentDeliveryMode'
import type { SettingsColorTheme } from '@/ts/settings/SettingsColorTheme'
import type { SettingsDateFormat } from '@/ts/settings/SettingsDateFormat'
import type { SettingsImageCompression } from '@/ts/settings/SettingsImageCompression'
import type { SettingsOverrides } from '@/ts/settings/SettingsOverrides'
import type { SettingsTimeFormat } from '@/ts/settings/SettingsTimeFormat'
import type { SettingsWeekStart } from '@/ts/settings/SettingsWeekStart'

export type SettingsResource = {
    object: 'settings'
    address: string | null
    signature: string
    poweredByFooter: boolean
    trackOpens: boolean
    trackClicks: boolean
    externalImages: boolean
    trustedSenders?: Array<string>
    blockedSenders: Array<string>
    blockedDomains: Array<string>
    blockedWords: Array<string>
    useDefaultBlockedWords: boolean
    semanticSearch: boolean
    replySuggestions: boolean
    knowledgeLearning: boolean
    marketingSenderName: string
    marketingPostalAddress: string
    workspaceName?: string
    timezone: string
    timeFormat: SettingsTimeFormat
    dateFormat: SettingsDateFormat
    weekStart: SettingsWeekStart
    colorTheme: SettingsColorTheme
    defaultEmailAlias?: string
    undoSendEnabled: boolean
    imageCompression: SettingsImageCompression
    attachmentDelivery: AttachmentDeliveryMode
    autoRead: boolean
    aiWrittenLabel: boolean
    animations: boolean
    desktopNewMail: boolean
    desktopOnlyWhenHidden: boolean
    phoneNewMail: boolean
    phoneReplies: boolean
    phoneScheduledSend: boolean
    phoneFollowUps: boolean
    phoneSendFailures: boolean
    inboxTabs: boolean
    primaryOnlyAlerts: boolean
    phonePreviews: boolean
    phoneSound: boolean
    phoneMutedWorkspaces: Array<string>
    labelAlerts: Record<string, Array<string>>
    soundNewMail: boolean
    soundAiDone: boolean
    soundSent: boolean
    translateLanguage: string
    translateReplies: boolean
    showAvatarToContacts: boolean
    lookupContactPhotos: boolean
    overrides: SettingsOverrides
    [key: string]: unknown
}