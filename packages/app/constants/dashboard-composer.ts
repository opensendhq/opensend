import type {
  DashboardComposerExits,
  DashboardComposerStart,
  DashboardLetter,
  DashboardLetterParts,
  DashboardRecipientFields,
} from '@/types/interfaces/dashboard-composer'
import type {
  DashboardRecipientField,
  DashboardTypedRecipients,
} from '@/types/types/dashboard-composer'
import { DASHBOARD_DRAFT_KINDS } from '@repo/api/constants/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_COMPOSER_EXITS: DashboardComposerExits = {
  BLANK: 'blank',
  KEPT: 'kept',
  SENDING: 'sending',
  DROPPED: 'dropped',
  STAYS: 'stays',
}

export const DASHBOARD_RECIPIENT_FIELDS: DashboardRecipientFields = {
  TO: 'to',
  CC: 'cc',
  BCC: 'bcc',
}

export const DASHBOARD_LETTER_PARTS: DashboardLetterParts = {
  ...DASHBOARD_RECIPIENT_FIELDS,
  SUBJECT: 'subject',
  TEXT: 'text',
}

export const DASHBOARD_RECIPIENT_LABELS: Record<DashboardRecipientField, () => string> = {
  [DASHBOARD_RECIPIENT_FIELDS.TO]: () => m['dashboard.composer.to'](),
  [DASHBOARD_RECIPIENT_FIELDS.CC]: () => m['dashboard.composer.cc'](),
  [DASHBOARD_RECIPIENT_FIELDS.BCC]: () => m['dashboard.composer.bcc'](),
}

export const DASHBOARD_LETTER_BLANK: DashboardLetter = {
  to: [],
  cc: [],
  bcc: [],
  subject: '',
  html: '',
  text: '',
  withFiles: true,
}

export const DASHBOARD_NEW_LETTER: DashboardComposerStart = {
  kind: DASHBOARD_DRAFT_KINDS.NEW,
  emailId: null,
  draft: null,
  letter: DASHBOARD_LETTER_BLANK,
  people: null,
}

export const DASHBOARD_TYPED_NOTHING: DashboardTypedRecipients = { to: '', cc: '', bcc: '' }

export const DASHBOARD_SEND_KEYS: string[] = ['mod', 'enter']

export const DASHBOARD_RECIPIENTS_SPLIT: RegExp = /[,;\r\n\t]/

export const DASHBOARD_RECIPIENTS_SPACES: RegExp = /\s+/

export const DASHBOARD_COMPOSER_WRONG_FIELD: string = '[aria-invalid="true"]'

export const DASHBOARD_COMPOSER_FIELD_CLASS: string =
  'h-[calc(2rem+var(--control-grow))] rounded-none border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent'
