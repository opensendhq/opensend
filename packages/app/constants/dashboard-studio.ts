import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DashboardStudioModes } from '@/types/interfaces/dashboard-studio'
import type { DashboardStudioMode } from '@/types/types/dashboard-studio'
import { Code, Desktop, DeviceMobile, TextAa } from '@phosphor-icons/react'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '@repo/api/constants/dashboard-broadcasts'
import { EMAIL_PREVIEW_DEVICES } from '@repo/ui/constants/mail'
import type { EmailPreviewDevice } from '@repo/ui/types/types/mail'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'
import { DASHBOARD_FIELD_KINDS } from '@/constants/dashboard-lists'

export const DASHBOARD_STUDIO_MODES: DashboardStudioModes = {
  HTML: 'html',
  TEXT: 'text',
}

export const DASHBOARD_STUDIO_MODE_ITEMS: SegmentedTabItem<DashboardStudioMode>[] = [
  { value: DASHBOARD_STUDIO_MODES.HTML, label: 'HTML', icon: Code },
  { value: DASHBOARD_STUDIO_MODES.TEXT, label: 'Plain text', icon: TextAa },
]

export const DASHBOARD_STUDIO_DEVICE_ITEMS: SegmentedTabItem<EmailPreviewDevice>[] = [
  { value: EMAIL_PREVIEW_DEVICES.DESKTOP, label: 'Desktop', icon: Desktop },
  { value: EMAIL_PREVIEW_DEVICES.PHONE, label: 'Phone', icon: DeviceMobile },
]

export const DASHBOARD_STUDIO_SAVE_HOTKEY: string = 'mod+s'

export const DASHBOARD_STUDIO_ADDRESS: RegExp = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/

export const DASHBOARD_STUDIO_MESSAGE_SIZE: number = 52

export const DASHBOARD_STUDIO_PREVIEW_SIZE: number = 48

export const DASHBOARD_STUDIO_PANE_MIN_SIZE: number = 30

export const DASHBOARD_STUDIO_HANDLE_CLASS: string = 'after:bg-border mx-0 w-px'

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

export const DASHBOARD_STUDIO_MESSAGE_TITLE: string = 'Message'

export const DASHBOARD_STUDIO_PREVIEW_TITLE: string = 'Preview'

export const DASHBOARD_STUDIO_MODE_LABEL: string = 'Format of the message'

export const DASHBOARD_STUDIO_DEVICE_LABEL: string = 'Size of the preview'

export const DASHBOARD_STUDIO_NO_SUBJECT: string = 'No subject yet'

export const DASHBOARD_STUDIO_NOTHING_WRITTEN: string = 'Nothing written yet'

export const DASHBOARD_STUDIO_SAVE_HINT: string =
  'Every change is saved by itself. Press Command or Control and S to save now.'

export const DASHBOARD_STUDIO_SAVE_FAILED_HINT: string =
  'The last change could not be saved. It is tried again with your next change.'

export const DASHBOARD_STUDIO_UNSAVED_REASON: string =
  'Your last change could not be saved. Fix what the save reported, then try again.'

export const DASHBOARD_STUDIO_MORE_LABEL: string = 'More actions'

export const DASHBOARD_STUDIO_TEST: string = 'Send test'

export const DASHBOARD_STUDIO_TEST_TITLE: string = 'Send a test'

export const DASHBOARD_STUDIO_TEST_FAILED_TITLE: string = 'Test not sent'

export const DASHBOARD_STUDIO_TEST_SENT_TITLE: string = 'Test sent'

export const DASHBOARD_STUDIO_DUPLICATE: string = 'Duplicate'

export const DASHBOARD_STUDIO_DELETE: string = 'Delete'

export const DASHBOARD_STUDIO_SUBJECT_LABEL: string = 'Subject'

export const DASHBOARD_STUDIO_FROM_LABEL: string = 'From'

export const DASHBOARD_STUDIO_REPLY_LABEL: string = 'Reply to'

export const DASHBOARD_STUDIO_FROM_PLACEHOLDER: string = 'Acme <hello@mail.example.com>'

export const DASHBOARD_STUDIO_REPLY_PLACEHOLDER: string = 'support@example.com'

export const studioReplyPlaceholder = (workspaceDefault: string | undefined): string =>
  workspaceDefault ? `${workspaceDefault}, the workspace default` : DASHBOARD_STUDIO_REPLY_PLACEHOLDER

export const DASHBOARD_STUDIO_REPLY_PROBLEM: string = 'Reply to is not a full address yet.'

export const DASHBOARD_STUDIO_TEST_TO_FIELD: DashboardCreateField = {
  id: 'to',
  label: 'To',
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: 'ada@example.com',
  required: true,
}

export const DASHBOARD_STUDIO_TEST_FROM_FIELD: DashboardCreateField = {
  id: 'from',
  label: 'From',
  kind: DASHBOARD_FIELD_KINDS.TEXT,
  placeholder: DASHBOARD_STUDIO_FROM_PLACEHOLDER,
  required: true,
}

export const studioTestSentDetail = (to: string[]): string => `It went to ${to.join(', ')}.`

export const DASHBOARD_TEMPLATE_STUDIO_LABEL: string = 'Template'

export const DASHBOARD_TEMPLATE_BACK: string = 'Templates'

export const DASHBOARD_TEMPLATE_BACK_HINT: string = 'Back to templates'

export const DASHBOARD_TEMPLATE_RENAME: string = 'Rename this template'

export const DASHBOARD_TEMPLATE_MISSING: string = 'This template could not be loaded.'

export const DASHBOARD_TEMPLATE_CHANGED: string = 'Unpublished changes'

export const DASHBOARD_TEMPLATE_STRAY_MAX: number = 12

export const DASHBOARD_TEMPLATE_MARKUP_START: string = '<'

export const DASHBOARD_TEMPLATE_SPLIT_ID: string = 'dashboard-template-studio'

export const DASHBOARD_TEMPLATE_HTML_LABEL: string = 'HTML of the template'

export const DASHBOARD_TEMPLATE_TEXT_LABEL: string = 'Plain text of the template'

export const DASHBOARD_TEMPLATE_BODY_HINT: string = 'Put a variable in as {{NAME}}.'

export const DASHBOARD_TEMPLATE_PREVIEW_LABEL: string = 'Preview of the template'

export const DASHBOARD_TEMPLATE_SUBJECT_PLACEHOLDER: string = 'Your order is on its way'

export const DASHBOARD_TEMPLATE_ALIAS_LABEL: string = 'Alias'

export const DASHBOARD_TEMPLATE_ALIAS_PLACEHOLDER: string = 'order-confirmation'

export const DASHBOARD_TEMPLATE_NAME_PROBLEM: string = 'Give the template a name first.'

export const DASHBOARD_TEMPLATE_ALIAS_PROBLEM: string = 'Give the template an alias first.'

export const DASHBOARD_TEMPLATE_SUBJECT_PROBLEM: string = 'Add a subject first.'

export const DASHBOARD_TEMPLATE_SAVE_FAILED_TITLE: string = 'Template not saved'

export const DASHBOARD_TEMPLATE_PUBLISH: string = 'Publish'

export const DASHBOARD_TEMPLATE_PUBLISH_HINT: string = 'Emails that use it get this version.'

export const DASHBOARD_TEMPLATE_PUBLISHED_HINT: string =
  'This version is already published. Change something first.'

export const DASHBOARD_TEMPLATE_PUBLISHED_TITLE: string = 'Template published'

export const DASHBOARD_TEMPLATE_PUBLISH_FAILED_TITLE: string = 'Template not published'

export const DASHBOARD_TEMPLATE_TEST_DESCRIPTION: string =
  'Sends the saved draft, with the defaults of its variables.'

export const DASHBOARD_TEMPLATE_DUPLICATED_TITLE: string = 'Template duplicated'

export const DASHBOARD_TEMPLATE_DUPLICATED_DETAIL: string = 'The copy is a draft with its own alias.'

export const DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE: string = 'Template not duplicated'

export const DASHBOARD_TEMPLATE_DELETED_TITLE: string = 'Template deleted'

export const DASHBOARD_TEMPLATE_DELETED_DETAIL: string =
  'Emails already sent with it keep their content.'

export const DASHBOARD_TEMPLATE_DELETE_FAILED_TITLE: string = 'Template not deleted'

export const DASHBOARD_TEMPLATE_DELETE_DESCRIPTION: string =
  'Emails already sent with it keep their content. This cannot be undone.'

export const DASHBOARD_TEMPLATE_DELETE_ACTION: string = 'Delete template'

export const DASHBOARD_TEMPLATE_VERSIONS: string = 'Version history'

export const DASHBOARD_TEMPLATE_VERSIONS_DESCRIPTION: string =
  'Every publish of this template, newest first. Restoring one puts it back in the editor.'

export const DASHBOARD_TEMPLATE_VERSIONS_LABEL: string = 'Versions'

export const DASHBOARD_TEMPLATE_VERSIONS_EMPTY_TITLE: string = 'No versions yet'

export const DASHBOARD_TEMPLATE_VERSIONS_EMPTY_DETAIL: string = 'Publishing makes the first.'

export const DASHBOARD_TEMPLATE_VERSIONS_LOADING: string = 'Loading the versions'

export const DASHBOARD_TEMPLATE_VERSION_LIVE: string = 'Live'

export const DASHBOARD_TEMPLATE_VERSION_PREVIEW: string = 'Preview of the version'

export const DASHBOARD_TEMPLATE_RESTORE: string = 'Restore this version'

export const DASHBOARD_TEMPLATE_RESTORE_HINT: string =
  'It goes back into the editor. What is sent changes when you publish.'

export const DASHBOARD_TEMPLATE_RESTORED_TITLE: string = 'Version restored'

export const DASHBOARD_TEMPLATE_RESTORE_FAILED_TITLE: string = 'Version not restored'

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

export const templateVersionLabel = (version: number): string => `Version ${version}`

export const templateRestoredDetail = (version: number): string =>
  `Version ${version} is in the editor. Publish it to send it.`

export const templateDeleteTitle = (name: string): string => `Delete ${name}?`

export const DASHBOARD_TEMPLATE_VARIABLES_TITLE: string = 'Variables'

export const DASHBOARD_TEMPLATE_VARIABLES_HINT: string =
  'A default fills the preview and any send that gives no value.'

export const DASHBOARD_TEMPLATE_VARIABLES_EMPTY: string = 'No variables yet'

export const DASHBOARD_TEMPLATE_VARIABLES_EMPTY_HINT: string =
  'Write {{NAME}} in the subject or the message.'

export const DASHBOARD_TEMPLATE_VARIABLE_PLACEHOLDER: string = 'No default'

export const templateVariableLabel = (name: string): string => `Default of ${name}`

export const DASHBOARD_BROADCAST_STUDIO_LABEL: string = 'Broadcast'

export const DASHBOARD_BROADCAST_BACK: string = 'Broadcasts'

export const DASHBOARD_BROADCAST_BACK_HINT: string = 'Back to broadcasts'

export const DASHBOARD_BROADCAST_RENAME: string = 'Rename this broadcast'

export const DASHBOARD_BROADCAST_SPLIT_ID: string = 'dashboard-broadcast-studio'

export const DASHBOARD_BROADCAST_HTML_LABEL: string = 'HTML of the broadcast'

export const DASHBOARD_BROADCAST_TEXT_LABEL: string = 'Plain text of the broadcast'

export const DASHBOARD_BROADCAST_BODY_HINT: string =
  'Use {{first_name}}, {{last_name}}, {{email}} and {{unsubscribe_url}}.'

export const DASHBOARD_BROADCAST_PREVIEW_LABEL: string = 'Preview of the broadcast'

export const DASHBOARD_BROADCAST_AUDIENCE_LABEL: string = 'Audience'

export const DASHBOARD_BROADCAST_TOPIC_LABEL: string = 'Topic'

export const DASHBOARD_BROADCAST_NO_TOPIC_LABEL: string = 'No topic, everyone subscribed'

export const DASHBOARD_BROADCAST_TOPICS_LIMIT: number = 100

export const DASHBOARD_BROADCAST_SUBJECT_PLACEHOLDER: string = 'What is new this month'

export const DASHBOARD_BROADCAST_FROM_PLACEHOLDER: string = 'Acme <news@mail.example.com>'

export const DASHBOARD_BROADCAST_NAME_PROBLEM: string = 'Give the broadcast a name first.'

export const DASHBOARD_BROADCAST_SUBJECT_PROBLEM: string = 'Add a subject first.'

export const DASHBOARD_BROADCAST_AUDIENCE_PROBLEM: string = 'Choose an audience first.'

export const DASHBOARD_BROADCAST_SAVE_FAILED_TITLE: string = 'Broadcast not saved'

export const DASHBOARD_BROADCAST_UNSUBSCRIBE_NOTE: string =
  'An unsubscribe link is added when you leave it out.'

export const DASHBOARD_BROADCAST_SAMPLE: Record<string, string> = {
  [DASHBOARD_FIRST_NAME_KEY]: 'Ada',
  [DASHBOARD_LAST_NAME_KEY]: 'Lovelace',
  [DASHBOARD_EMAIL_KEY]: 'ada@example.com',
  [DASHBOARD_UNSUBSCRIBE_KEY]: 'https://example.com/unsubscribe',
}

export const DASHBOARD_BROADCAST_VARIABLES: string[] = Object.keys(DASHBOARD_BROADCAST_SAMPLE)

export const DASHBOARD_BROADCAST_TEST_DESCRIPTION: string =
  'Sends the saved draft to one address, filled in as for a sample contact.'

export const DASHBOARD_BROADCAST_SCHEDULE: string = 'Schedule'

export const DASHBOARD_BROADCAST_SCHEDULE_TITLE: string = 'Schedule broadcast'

export const DASHBOARD_BROADCAST_SCHEDULE_DESCRIPTION: string = 'Pick the time it starts sending.'

export const DASHBOARD_BROADCAST_SEND: string = 'Send now'

export const broadcastSendDescription = (audience: string): string =>
  `It starts sending at once, to everyone subscribed to ${audience}. This cannot be undone.`

export const DASHBOARD_BROADCAST_SENT_TITLE: string = 'Broadcast on its way'

export const DASHBOARD_BROADCAST_SCHEDULED_TITLE: string = 'Broadcast scheduled'

export const DASHBOARD_BROADCAST_REPORT_EYEBROW: string = 'Broadcast'

export const DASHBOARD_BROADCAST_REPORT_DESCRIPTION: string =
  'Write, schedule and follow one broadcast.'

export const DASHBOARD_BROADCAST_MISSING: string = 'This broadcast could not be loaded.'

export const DASHBOARD_BROADCAST_CONFIRM_FIELDS: DashboardCreateField[] = []

export const broadcastPeople = (people: number): string =>
  `${people.toLocaleString()} ${people === 1 ? 'person' : 'people'}`

export const broadcastSentDetail = (people: number, audience: string): string =>
  `It goes to ${broadcastPeople(people)} in ${audience}.`

export const broadcastScheduledDetail = (people: number, when: string): string =>
  `It goes to ${broadcastPeople(people)} on ${when}.`

export const DASHBOARD_BROADCAST_SEND_FAILED_TITLE: string = 'Broadcast not sent'

export const DASHBOARD_BROADCAST_NO_SENDER: string = 'Add a sender on a verified domain first.'

export const DASHBOARD_STUDIO_NO_BODY: string = 'Write the message first.'

export const DASHBOARD_BROADCAST_NO_RECIPIENTS: string = 'Nobody is subscribed to this audience.'

export const DASHBOARD_BROADCAST_DUPLICATED_TITLE: string = 'Broadcast duplicated'

export const DASHBOARD_BROADCAST_DUPLICATED_DETAIL: string = 'The copy is a draft. Nothing was sent.'

export const DASHBOARD_BROADCAST_DUPLICATE_FAILED_TITLE: string = 'Broadcast not duplicated'

export const DASHBOARD_BROADCAST_DELETED_TITLE: string = 'Broadcast deleted'

export const DASHBOARD_BROADCAST_DELETED_DETAIL: string = 'It will not be sent.'

export const DASHBOARD_BROADCAST_DELETE_FAILED_TITLE: string = 'Broadcast not deleted'

export const DASHBOARD_BROADCAST_DELETE_DESCRIPTION: string =
  'A scheduled broadcast is never sent. This cannot be undone.'

export const DASHBOARD_BROADCAST_DELETE_ACTION: string = 'Delete broadcast'

export const broadcastDeleteTitle = (name: string): string => `Delete ${name}?`

export const broadcastSendTitle = (people: number): string =>
  `Send to ${broadcastPeople(people)}?`

export const broadcastGoesTo = (people: number, audience: string): string =>
  `Goes to ${broadcastPeople(people)} in ${audience}.`

export const DASHBOARD_STUDIO_EXPORT_HIDDEN: string[] = ['html', 'text', 'design', 'defaults']
