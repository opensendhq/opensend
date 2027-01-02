import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '@repo/api/constants/dashboard-broadcasts'
import type {
  DashboardStudioModes,
  DashboardStudioPanels,
} from '@/types/interfaces/dashboard-studio'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import { Code, Desktop, DeviceMobile, TextAa } from '@phosphor-icons/react'
import type { DashboardStudioMode } from '@/types/types/dashboard-studio'
import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'
import type { EmailPreviewDevice } from '@repo/ui/types/types/mail'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'
import { EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_STUDIO_MODES: DashboardStudioModes = {
  HTML: 'html',
  TEXT: 'text',
}

export const DASHBOARD_STUDIO_MODE_ITEMS = (): SegmentedTabItem<DashboardStudioMode>[] => [
  {
    value: DASHBOARD_STUDIO_MODES.HTML,
    label: m['dashboard.studio.modeItems.html.label'](),
    icon: Code,
  },
  {
    value: DASHBOARD_STUDIO_MODES.TEXT,
    label: m['dashboard.studio.modeItems.text.label'](),
    icon: TextAa,
  },
]

export const DASHBOARD_STUDIO_DEVICE_ITEMS = (): SegmentedTabItem<EmailPreviewDevice>[] => [
  {
    value: EMAIL_PREVIEW_DEVICES.DESKTOP,
    label: m['dashboard.studio.deviceItems.desktop.label'](),
    icon: Desktop,
  },
  {
    value: EMAIL_PREVIEW_DEVICES.PHONE,
    label: m['dashboard.studio.deviceItems.phone.label'](),
    icon: DeviceMobile,
  },
]

export const DASHBOARD_STUDIO_SAVE_HOTKEY: string = 'mod+s'

export const DASHBOARD_STUDIO_ADDRESS: RegExp = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

export const DASHBOARD_STUDIO_MESSAGE_SIZE: number = 52

export const DASHBOARD_STUDIO_PREVIEW_SIZE: number = 48

export const DASHBOARD_STUDIO_PANE_MIN_SIZE: number = 30

export const DASHBOARD_STUDIO_HANDLE_CLASS: string = 'after:bg-border mx-0 w-px'

export const DASHBOARD_STUDIO_PANELS: DashboardStudioPanels = {
  MESSAGE: 'message',
  PREVIEW: 'preview',
}

export const DASHBOARD_STUDIO_PANEL_IDS: string[] = [
  DASHBOARD_STUDIO_PANELS.MESSAGE,
  DASHBOARD_STUDIO_PANELS.PREVIEW,
]

export const DASHBOARD_STUDIO_STACK_CLASS: string = 'h-full overflow-y-auto overscroll-contain'

export const DASHBOARD_STUDIO_STACK_MESSAGE_CLASS: string = 'h-[34rem] border-b'

export const DASHBOARD_STUDIO_STACK_PREVIEW_CLASS: string = 'h-[40rem]'

export const DASHBOARD_STUDIO_ROW_CLASS: string =
  'focus-within:bg-gray-a2 flex min-h-10 items-center gap-3 border-b pl-3 pr-2 transition-hover focus-within:shadow-[inset_2px_0_0_var(--foreground)]'

export const DASHBOARD_STUDIO_ROW_LABEL_CLASS: string =
  'text-muted-foreground text-caption w-16 shrink-0 font-medium'

export const DASHBOARD_STUDIO_INPUT_CLASS: string =
  'aria-invalid:text-danger-text h-10 rounded-none border-0 bg-transparent px-0 focus-visible:ring-0 focus-visible:ring-offset-0'

export const DASHBOARD_STUDIO_SELECT_CLASS: string =
  'h-10 rounded-none border-0 bg-transparent px-0 shadow-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0'

export const DASHBOARD_STUDIO_EDITOR_CLASS: string = 'bg-card min-h-0 flex-1'

export const DASHBOARD_STUDIO_HINT_CLASS: string =
  'text-muted-foreground text-caption shrink-0 border-b px-3 py-2'

export const DASHBOARD_STUDIO_FOOT_CLASS: string = 'bg-card shrink-0 border-t'

export const DASHBOARD_STUDIO_MESSAGE_TITLE = (): string => m['dashboard.studio.messageTitle']()

export const DASHBOARD_STUDIO_PREVIEW_TITLE = (): string => m['dashboard.studio.previewTitle']()

export const DASHBOARD_STUDIO_MODE_LABEL = (): string => m['dashboard.studio.modeLabel']()

export const DASHBOARD_STUDIO_DEVICE_LABEL = (): string => m['dashboard.studio.deviceLabel']()

export const DASHBOARD_STUDIO_NO_SUBJECT = (): string => m['dashboard.studio.noSubject']()

export const DASHBOARD_STUDIO_NOTHING_WRITTEN = (): string => m['dashboard.studio.nothingWritten']()

export const DASHBOARD_STUDIO_SAVE_HINT = (): string => m['dashboard.studio.saveHint']()

export const DASHBOARD_STUDIO_SAVE_FAILED_HINT = (): string =>
  m['dashboard.studio.saveFailedHint']()

export const DASHBOARD_STUDIO_UNSAVED_REASON = (): string => m['dashboard.studio.unsavedReason']()

export const DASHBOARD_STUDIO_MORE_LABEL = (): string => m['dashboard.studio.moreLabel']()

export const DASHBOARD_STUDIO_TEST = (): string => m['dashboard.studio.test']()

export const DASHBOARD_STUDIO_TEST_TITLE = (): string => m['dashboard.studio.testTitle']()

export const DASHBOARD_STUDIO_TEST_FAILED_TITLE = (): string =>
  m['dashboard.studio.testFailedTitle']()

export const DASHBOARD_STUDIO_TEST_SENT_TITLE = (): string => m['dashboard.studio.testSentTitle']()

export const DASHBOARD_STUDIO_DUPLICATE = (): string => m['dashboard.studio.duplicate']()

export const DASHBOARD_STUDIO_DELETE = (): string => m['dashboard.studio.delete']()

export const DASHBOARD_STUDIO_SUBJECT_LABEL = (): string => m['dashboard.studio.subjectLabel']()

export const DASHBOARD_STUDIO_FROM_LABEL = (): string => m['dashboard.studio.fromLabel']()

export const DASHBOARD_STUDIO_REPLY_LABEL = (): string => m['dashboard.studio.replyLabel']()

export const DASHBOARD_STUDIO_FROM_PLACEHOLDER = (): string =>
  m['dashboard.studio.fromPlaceholder']()

export const DASHBOARD_STUDIO_REPLY_PLACEHOLDER = (): string =>
  m['dashboard.studio.replyPlaceholder']()

export const studioReplyPlaceholder = (workspaceDefault: string | undefined): string =>
  workspaceDefault
    ? m['dashboard.studio.studioReplyPlaceholder']({ workspaceDefault })
    : DASHBOARD_STUDIO_REPLY_PLACEHOLDER()

export const DASHBOARD_STUDIO_REPLY_PROBLEM = (): string => m['dashboard.studio.replyProblem']()

export const DASHBOARD_STUDIO_TEST_TO_FIELD = (): DashboardCreateField => ({
  id: 'to',
  label: m['dashboard.studio.testToField.label'](),
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: m['dashboard.studio.testToField.placeholder'](),
  required: true,
})

export const DASHBOARD_STUDIO_TEST_FROM_FIELD = (): DashboardCreateField => ({
  id: 'from',
  label: m['dashboard.studio.testFromField.label'](),
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: DASHBOARD_STUDIO_FROM_PLACEHOLDER(),
  required: true,
})

export const studioTestSentDetail = (to: string[]): string =>
  m['dashboard.studio.studioTestSentDetail']({ to: to.join(', ') })

export const DASHBOARD_TEMPLATE_STUDIO_LABEL = (): string =>
  m['dashboard.studio.templateStudioLabel']()

export const DASHBOARD_TEMPLATE_BACK = (): string => m['dashboard.studio.templateBack']()

export const DASHBOARD_TEMPLATE_BACK_HINT = (): string => m['dashboard.studio.templateBackHint']()

export const DASHBOARD_TEMPLATE_RENAME = (): string => m['dashboard.studio.templateRename']()

export const DASHBOARD_TEMPLATE_MISSING = (): string => m['dashboard.studio.templateMissing']()

export const DASHBOARD_TEMPLATE_CHANGED = (): string => m['dashboard.studio.templateChanged']()

export const DASHBOARD_TEMPLATE_STRAY_MAX: number = 12

export const DASHBOARD_TEMPLATE_MARKUP_START: string = '<'

export const DASHBOARD_TEMPLATE_SPLIT_ID: string = 'dashboard-template-studio'

export const DASHBOARD_TEMPLATE_HTML_LABEL = (): string => m['dashboard.studio.templateHtmlLabel']()

export const DASHBOARD_TEMPLATE_TEXT_LABEL = (): string => m['dashboard.studio.templateTextLabel']()

export const DASHBOARD_TEMPLATE_BODY_HINT = (): string => m['dashboard.studio.templateBodyHint']()

export const DASHBOARD_TEMPLATE_PREVIEW_LABEL = (): string =>
  m['dashboard.studio.templatePreviewLabel']()

export const DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER = (): string =>
  m['dashboard.studio.templateSubjectPlaceholder']()

export const DASHBOARD_TEMPLATE_ALIAS_LABEL = (): string =>
  m['dashboard.studio.templateAliasLabel']()

export const DASHBOARD_TEMPLATE_ALIAS_PLACEHOLDER: string = 'order-confirmation'

export const DASHBOARD_TEMPLATE_NAME_PROBLEM = (): string =>
  m['dashboard.studio.templateNameProblem']()

export const DASHBOARD_TEMPLATE_ALIAS_PROBLEM = (): string =>
  m['dashboard.studio.templateAliasProblem']()

export const DASHBOARD_TEMPLATE_SUBJECT_PROBLEM = (): string =>
  m['dashboard.studio.templateSubjectProblem']()

export const DASHBOARD_TEMPLATE_SAVE_FAILED_TITLE = (): string =>
  m['dashboard.studio.templateSaveFailedTitle']()

export const DASHBOARD_TEMPLATE_PUBLISH = (): string => m['dashboard.studio.templatePublish']()

export const DASHBOARD_TEMPLATE_PUBLISH_HINT = (): string =>
  m['dashboard.studio.templatePublishHint']()

export const DASHBOARD_TEMPLATE_PUBLISHED_HINT = (): string =>
  m['dashboard.studio.templatePublishedHint']()

export const DASHBOARD_TEMPLATE_PUBLISHED_TITLE = (): string =>
  m['dashboard.studio.templatePublishedTitle']()

export const DASHBOARD_TEMPLATE_PUBLISH_FAILED_TITLE = (): string =>
  m['dashboard.studio.templatePublishFailedTitle']()

export const DASHBOARD_TEMPLATE_TEST_DESCRIPTION = (): string =>
  m['dashboard.studio.templateTestDescription']()

export const DASHBOARD_TEMPLATE_DUPLICATED_TITLE = (): string =>
  m['dashboard.studio.templateDuplicatedTitle']()

export const DASHBOARD_TEMPLATE_DUPLICATED_DETAIL = (): string =>
  m['dashboard.studio.templateDuplicatedDetail']()

export const DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE = (): string =>
  m['dashboard.studio.templateDuplicateFailedTitle']()

export const DASHBOARD_TEMPLATE_DELETED_TITLE = (): string =>
  m['dashboard.studio.templateDeletedTitle']()

export const DASHBOARD_TEMPLATE_DELETED_DETAIL = (): string =>
  m['dashboard.studio.templateDeletedDetail']()

export const DASHBOARD_TEMPLATE_DELETE_FAILED_TITLE = (): string =>
  m['dashboard.studio.templateDeleteFailedTitle']()

export const DASHBOARD_TEMPLATE_DELETE_DESCRIPTION = (): string =>
  m['dashboard.studio.templateDeleteDescription']()

export const DASHBOARD_TEMPLATE_DELETE_ACTION = (): string =>
  m['dashboard.studio.templateDeleteAction']()

export const DASHBOARD_TEMPLATE_VERSIONS = (): string => m['dashboard.studio.templateVersions']()

export const DASHBOARD_TEMPLATE_VERSIONS_DESCRIPTION = (): string =>
  m['dashboard.studio.templateVersionsDescription']()

export const DASHBOARD_TEMPLATE_VERSIONS_LABEL = (): string =>
  m['dashboard.studio.templateVersionsLabel']()

export const DASHBOARD_TEMPLATE_VERSIONS_EMPTY_TITLE = (): string =>
  m['dashboard.studio.templateVersionsEmptyTitle']()

export const DASHBOARD_TEMPLATE_VERSIONS_EMPTY_DETAIL = (): string =>
  m['dashboard.studio.templateVersionsEmptyDetail']()

export const DASHBOARD_TEMPLATE_VERSIONS_LOADING = (): string =>
  m['dashboard.studio.templateVersionsLoading']()

export const DASHBOARD_TEMPLATE_VERSION_LIVE = (): string =>
  m['dashboard.studio.templateVersionLive']()

export const DASHBOARD_TEMPLATE_VERSION_PREVIEW = (): string =>
  m['dashboard.studio.templateVersionPreview']()

export const DASHBOARD_TEMPLATE_RESTORE = (): string => m['dashboard.studio.templateRestore']()

export const DASHBOARD_TEMPLATE_RESTORE_HINT = (): string =>
  m['dashboard.studio.templateRestoreHint']()

export const DASHBOARD_TEMPLATE_RESTORED_TITLE = (): string =>
  m['dashboard.studio.templateRestoredTitle']()

export const DASHBOARD_TEMPLATE_RESTORE_FAILED_TITLE = (): string =>
  m['dashboard.studio.templateRestoreFailedTitle']()

export const DASHBOARD_TEMPLATE_VERSIONS_LIMIT: number = 50

export const DASHBOARD_TEMPLATE_VERSIONS_SHEET_CLASS: string =
  'flex w-full flex-col gap-0 p-0 sm:max-w-[820px]'

export const DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS: string =
  'flex min-h-0 flex-1 flex-col sm:flex-row'

export const DASHBOARD_TEMPLATE_VERSIONS_LIST_CLASS: string =
  'max-h-52 shrink-0 border-b sm:max-h-none sm:w-64 sm:border-b-0 sm:border-r'

export const DASHBOARD_TEMPLATE_VERSIONS_ITEMS_CLASS: string = 'flex flex-col gap-2 p-3'

export const DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS: string =
  'bg-card flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-4 py-3'

export const templateVersionLabel = (version: number): string =>
  m['dashboard.studio.templateVersionLabel']({ version })

export const templateRestoredDetail = (version: number): string =>
  m['dashboard.studio.templateRestoredDetail']({ version })

export const templateDeleteTitle = (name: string): string =>
  m['dashboard.studio.templateDeleteTitle']({ name })

export const DASHBOARD_TEMPLATE_VARIABLES_TITLE = (): string =>
  m['dashboard.studio.templateVariablesTitle']()

export const DASHBOARD_TEMPLATE_VARIABLES_HINT = (): string =>
  m['dashboard.studio.templateVariablesHint']()

export const DASHBOARD_TEMPLATE_VARIABLES_EMPTY = (): string =>
  m['dashboard.studio.templateVariablesEmpty']()

export const DASHBOARD_TEMPLATE_VARIABLES_EMPTY_HINT = (): string =>
  m['dashboard.studio.templateVariablesEmptyHint']()

export const DASHBOARD_TEMPLATE_VARIABLE_PLACEHOLDER = (): string =>
  m['dashboard.studio.templateVariablePlaceholder']()

export const templateVariableLabel = (name: string): string =>
  m['dashboard.studio.templateVariableLabel']({ name })

export const DASHBOARD_BROADCAST_STUDIO_LABEL = (): string =>
  m['dashboard.studio.broadcastStudioLabel']()

export const DASHBOARD_BROADCAST_BACK = (): string => m['dashboard.studio.broadcastBack']()

export const DASHBOARD_BROADCAST_BACK_HINT = (): string => m['dashboard.studio.broadcastBackHint']()

export const DASHBOARD_BROADCAST_RENAME = (): string => m['dashboard.studio.broadcastRename']()

export const DASHBOARD_BROADCAST_SPLIT_ID: string = 'dashboard-broadcast-studio'

export const DASHBOARD_BROADCAST_HTML_LABEL = (): string =>
  m['dashboard.studio.broadcastHtmlLabel']()

export const DASHBOARD_BROADCAST_TEXT_LABEL = (): string =>
  m['dashboard.studio.broadcastTextLabel']()

export const DASHBOARD_BROADCAST_BODY_HINT = (): string => m['dashboard.studio.broadcastBodyHint']()

export const DASHBOARD_BROADCAST_PREVIEW_LABEL = (): string =>
  m['dashboard.studio.broadcastPreviewLabel']()

export const DASHBOARD_BROADCAST_AUDIENCE_LABEL = (): string =>
  m['dashboard.studio.broadcastAudienceLabel']()

export const DASHBOARD_BROADCAST_TOPIC_LABEL = (): string =>
  m['dashboard.studio.broadcastTopicLabel']()

export const DASHBOARD_BROADCAST_OPENS_LABEL = (): string =>
  m['dashboard.studio.broadcastOpensLabel']()

export const DASHBOARD_BROADCAST_CLICKS_LABEL = (): string =>
  m['dashboard.studio.broadcastClicksLabel']()

export const DASHBOARD_BROADCAST_NO_TOPIC_LABEL = (): string =>
  m['dashboard.studio.broadcastNoTopicLabel']()

export const DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER = (): string =>
  m['dashboard.studio.broadcastSubjectPlaceholder']()

export const DASHBOARD_BROADCAST_FROM_PLACEHOLDER = (): string =>
  m['dashboard.studio.broadcastFromPlaceholder']()

export const DASHBOARD_BROADCAST_NAME_PROBLEM = (): string =>
  m['dashboard.studio.broadcastNameProblem']()

export const DASHBOARD_BROADCAST_SUBJECT_PROBLEM = (): string =>
  m['dashboard.studio.broadcastSubjectProblem']()

export const DASHBOARD_BROADCAST_AUDIENCE_PROBLEM = (): string =>
  m['dashboard.studio.broadcastAudienceProblem']()

export const DASHBOARD_BROADCAST_SAVE_FAILED_TITLE = (): string =>
  m['dashboard.studio.broadcastSaveFailedTitle']()

export const DASHBOARD_BROADCAST_UNSUBSCRIBE_NOTE = (): string =>
  m['dashboard.studio.broadcastUnsubscribeNote']()

export const DASHBOARD_BROADCAST_SAMPLE = (): Record<string, string> => ({
  [DASHBOARD_FIRST_NAME_KEY]: m['dashboard.studio.broadcastSample.firstNameKey'](),
  [DASHBOARD_LAST_NAME_KEY]: m['dashboard.studio.broadcastSample.lastNameKey'](),
  [DASHBOARD_EMAIL_KEY]: m['dashboard.studio.broadcastSample.emailKey'](),
  [DASHBOARD_UNSUBSCRIBE_KEY]: 'https://example.com/unsubscribe',
})

export const DASHBOARD_BROADCAST_VARIABLES = (): string[] =>
  Object.keys(DASHBOARD_BROADCAST_SAMPLE())

export const DASHBOARD_BROADCAST_TEST_DESCRIPTION = (): string =>
  m['dashboard.studio.broadcastTestDescription']()

export const DASHBOARD_BROADCAST_SCHEDULE = (): string => m['dashboard.studio.broadcastSchedule']()

export const DASHBOARD_BROADCAST_SCHEDULE_TITLE = (): string =>
  m['dashboard.studio.broadcastScheduleTitle']()

export const DASHBOARD_BROADCAST_SCHEDULE_DESCRIPTION = (): string =>
  m['dashboard.studio.broadcastScheduleDescription']()

export const DASHBOARD_BROADCAST_SEND = (): string => m['dashboard.studio.broadcastSend']()

export const broadcastSendDescription = (audience: string): string =>
  m['dashboard.studio.broadcastSendDescription']({ audience })

export const DASHBOARD_BROADCAST_SENT_TITLE = (): string =>
  m['dashboard.studio.broadcastSentTitle']()

export const DASHBOARD_BROADCAST_SCHEDULED_TITLE = (): string =>
  m['dashboard.studio.broadcastScheduledTitle']()

export const DASHBOARD_BROADCAST_WAITS_TITLE = (): string =>
  m['dashboard.studio.broadcastWaitsTitle']()

export const DASHBOARD_BROADCAST_REPORT_EYEBROW = (): string =>
  m['dashboard.studio.broadcastReportEyebrow']()

export const DASHBOARD_BROADCAST_REPORT_DESCRIPTION = (): string =>
  m['dashboard.studio.broadcastReportDescription']()

export const DASHBOARD_BROADCAST_MISSING = (): string => m['dashboard.studio.broadcastMissing']()

export const DASHBOARD_BROADCAST_CONFIRM_FIELDS: DashboardCreateField[] = []

export const broadcastPeople = (people: number): string =>
  people === 1
    ? m['dashboard.studio.broadcastPeople']({ people: people.toLocaleString(getLocale()) })
    : m['dashboard.studio.broadcastPeople2']({ people: people.toLocaleString(getLocale()) })

export const broadcastSentDetail = (people: number, audience: string): string =>
  m['dashboard.studio.broadcastSentDetail']({ broadcastPeople: broadcastPeople(people), audience })

export const broadcastScheduledDetail = (people: number, when: string): string =>
  m['dashboard.studio.broadcastScheduledDetail']({ broadcastPeople: broadcastPeople(people), when })

export const DASHBOARD_BROADCAST_SEND_FAILED_TITLE = (): string =>
  m['dashboard.studio.broadcastSendFailedTitle']()

export const DASHBOARD_BROADCAST_NO_SENDER = (): string => m['dashboard.studio.broadcastNoSender']()

export const DASHBOARD_STUDIO_NO_BODY = (): string => m['dashboard.studio.noBody']()

export const DASHBOARD_BROADCAST_NO_RECIPIENTS = (): string =>
  m['dashboard.studio.broadcastNoRecipients']()

export const DASHBOARD_BROADCAST_DUPLICATED_TITLE = (): string =>
  m['dashboard.studio.broadcastDuplicatedTitle']()

export const DASHBOARD_BROADCAST_DUPLICATED_DETAIL = (): string =>
  m['dashboard.studio.broadcastDuplicatedDetail']()

export const DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE = (): string =>
  m['dashboard.studio.broadcastDuplicateFailedTitle']()

export const DASHBOARD_BROADCAST_DELETED_TITLE = (): string =>
  m['dashboard.studio.broadcastDeletedTitle']()

export const DASHBOARD_BROADCAST_DELETED_DETAIL = (): string =>
  m['dashboard.studio.broadcastDeletedDetail']()

export const DASHBOARD_BROADCAST_DELETE_FAILED_TITLE = (): string =>
  m['dashboard.studio.broadcastDeleteFailedTitle']()

export const DASHBOARD_BROADCAST_DELETE_DESCRIPTION = (): string =>
  m['dashboard.studio.broadcastDeleteDescription']()

export const DASHBOARD_BROADCAST_DELETE_ACTION = (): string =>
  m['dashboard.studio.broadcastDeleteAction']()

export const broadcastDeleteTitle = (name: string): string =>
  m['dashboard.studio.broadcastDeleteTitle']({ name })

export const broadcastSendTitle = (people: number): string =>
  m['dashboard.studio.broadcastSendTitle']({ broadcastPeople: broadcastPeople(people) })

export const broadcastGoesTo = (people: number, audience: string): string =>
  m['dashboard.studio.broadcastGoesTo']({ broadcastPeople: broadcastPeople(people), audience })

export const DASHBOARD_STUDIO_EXPORT_HIDDEN: string[] = ['html', 'text', 'design', 'defaults']
