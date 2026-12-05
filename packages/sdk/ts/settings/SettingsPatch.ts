import type { AttachmentDeliveryMode } from '@/ts/emails/AttachmentDeliveryMode'
import type { SettingsColorTheme } from '@/ts/settings/SettingsColorTheme'
import type { SettingsDateFormat } from '@/ts/settings/SettingsDateFormat'
import type { SettingsImageCompression } from '@/ts/settings/SettingsImageCompression'
import type { SettingsTimeFormat } from '@/ts/settings/SettingsTimeFormat'
import type { SettingsWeekStart } from '@/ts/settings/SettingsWeekStart'

export type SettingsPatch = {
    signature?: string | null
    poweredByFooter?: boolean | null
    trackOpens?: boolean | null
    trackClicks?: boolean | null
    externalImages?: boolean | null
    trustedSenders?: Array<string> | null
    blockedSenders?: Array<string> | null
    blockedDomains?: Array<string> | null
    blockedWords?: Array<string> | null
    useDefaultBlockedWords?: boolean | null
    semanticSearch?: boolean | null
    replySuggestions?: boolean | null
    knowledgeLearning?: boolean | null
    marketingSenderName?: string | null
    marketingPostalAddress?: string | null
    workspaceName?: string
    timezone?: string
    timeFormat?: SettingsTimeFormat
    dateFormat?: SettingsDateFormat
    weekStart?: SettingsWeekStart
    colorTheme?: SettingsColorTheme
    defaultEmailAlias?: string
    undoSendEnabled?: boolean
    imageCompression?: SettingsImageCompression
    attachmentDelivery?: AttachmentDeliveryMode
    autoRead?: boolean
    aiWrittenLabel?: boolean
    animations?: boolean
    desktopNewMail?: boolean
    desktopOnlyWhenHidden?: boolean
    phoneNewMail?: boolean
    phoneReplies?: boolean
    phoneScheduledSend?: boolean
    phoneFollowUps?: boolean
    phoneSendFailures?: boolean
    inboxTabs?: boolean
    primaryOnlyAlerts?: boolean
    phonePreviews?: boolean
    phoneSound?: boolean
    phoneMutedWorkspaces?: Array<string>
    labelAlerts?: Record<string, Array<string>>
    soundNewMail?: boolean
    soundAiDone?: boolean
    soundSent?: boolean
    translateLanguage?: string
    translateReplies?: boolean
    showAvatarToContacts?: boolean
    lookupContactPhotos?: boolean
}