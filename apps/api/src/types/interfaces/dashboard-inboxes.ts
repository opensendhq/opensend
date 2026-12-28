import type {
  DashboardEmailRow,
  DashboardInboundRow,
  DashboardMemberRow,
  DashboardRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type {
  DashboardAgentFolder,
  DashboardDraftKind,
  DashboardDraftState,
  DashboardInboxAction,
  DashboardInboxDirection,
  DashboardInboxFlag,
  DashboardInboxFolder,
  DashboardInboxMove,
  DashboardInboxSource,
  DashboardInboxStep,
  DashboardInboxTone,
  DashboardWritingKind,
  DashboardWritingOutcome,
} from '#api/types/types/dashboard-inboxes'
import type { DashboardSenderCheck } from '#api/types/types/dashboard-inbound'
import type { DashboardEmailStatus, DashboardMode } from '#api/types/types/dashboard-sets'

export interface DashboardInboxFolders {
  INBOX: 'inbox'
  ARCHIVE: 'archive'
  SENT: 'sent'
  SPAM: 'spam'
  TRASH: 'trash'
}

export interface DashboardInboxMoves {
  INBOX: 'inbox'
  ARCHIVE: 'archive'
  SPAM: 'spam'
  TRASH: 'trash'
}

export interface DashboardAgentFolders {
  ARCHIVE: 'archive'
  SPAM: 'spam'
  TRASH: 'trash'
}

export interface DashboardAgentForward {
  to: string
  note: string
}

export interface DashboardAgentDecision {
  needsAttention: boolean
  reply: string | null
  forward: DashboardAgentForward | null
  labels: string[]
  assignee: string | null
  folder: DashboardAgentFolder | null
}

export interface DashboardWritingKinds {
  INBOX_AGENT: 'inbox-agent'
  INBOX_AGENT_SENDER: 'inbox-agent-sender'
  INBOX_AGENT_UNSURE: 'inbox-agent-unsure'
  INBOX_WRITING: 'inbox-writing'
}

export interface DashboardAgentShare {
  kind: DashboardWritingKind
  part: number
  said: string
}

export interface DashboardWritingQuestion {
  workspaceId: string
  kind: DashboardWritingKind
  tokens: number
  system: string
  data: Record<string, unknown>
}

export interface DashboardWritingAnswer {
  outcome: DashboardWritingOutcome
  said: string
}

export interface DashboardThreadRows {
  arrived: Map<string, DashboardInboundRow>
  sent: Map<string, DashboardEmailRow>
}

export interface DashboardAgentView {
  inbox: DashboardInboxRow
  thread: DashboardInboxThreadRow
  link: DashboardInboxEmailRow
  emails: DashboardInboxEmailRow[]
  drafts: DashboardInboxDraftRow[]
  forwarded: boolean
  members: DashboardMemberRow[]
}

export interface DashboardWritingOutcomes {
  ANSWERED: 'answered'
  FAILED: 'failed'
  OFF: 'off'
  SPENT: 'spent'
}

export interface DashboardShownEmail {
  current: boolean
  direction: DashboardInboxDirection
  senderCheck: DashboardSenderCheck | null
  newcomer: boolean
  from: string
  to: string[]
  cc: string[]
  date: string
  subject: string
  files: string[]
  text: string
}

export interface DashboardInboxDirections {
  INBOUND: 'inbound'
  OUTBOUND: 'outbound'
}

export interface DashboardInboxTones {
  CONCISE_PROFESSIONAL: 'concise_professional'
  CONCISE_CASUAL: 'concise_casual'
  EXPANDED_PROFESSIONAL: 'expanded_professional'
  EXPANDED_CASUAL: 'expanded_casual'
}

export interface DashboardInboxActions {
  DRAFT_REPLY: 'draft_reply'
  FORWARD_THREAD: 'forward_thread'
  ADD_LABELS: 'add_labels'
  ASSIGN_THREAD: 'assign_thread'
  MARK_AS_SPAM: 'mark_as_spam'
  ARCHIVE: 'archive'
  MOVE_TO_TRASH: 'move_to_trash'
}

export interface DashboardInboxSources {
  API: 'api'
  DASHBOARD: 'dashboard'
  AGENT: 'agent'
  SYSTEM: 'system'
}

export interface DashboardInboxFlags {
  YES: 'yes'
  NO: 'no'
}

export interface DashboardInboxSteps {
  JOIN: 'join'
  AGENT: 'agent'
}

export interface DashboardDraftKinds {
  NEW: 'new'
  REPLY: 'reply'
  FORWARD: 'forward'
}

export interface DashboardDraftStates {
  OPEN: 'open'
  SENDING: 'sending'
  SENT: 'sent'
}

export interface DashboardThreadStatuses {
  READ: 'read'
  UNREAD: 'unread'
}

export interface DashboardThreadQueryKeys {
  FROM: 'from'
  TO: 'to'
  CC: 'cc'
  BCC: 'bcc'
  LABEL: 'label'
  HAS: 'has'
  IS: 'is'
  IN: 'in'
  AFTER: 'after'
  BEFORE: 'before'
}

export interface DashboardThreadSearch {
  all: string[]
  none: string[]
  from: string[]
  to: string[]
  cc: string[]
  bcc: string[]
  labels: string[]
  folders: DashboardInboxFolder[]
  read: DashboardInboxFlag | null
  filed: DashboardInboxFlag | null
  since: number | null
  until: number | null
}

export interface DashboardThreadPlace {
  folders: DashboardInboxFolder[]
  direction: DashboardInboxDirection | null
}

export interface DashboardThreadWanted {
  inbox: DashboardInboxRow | null
  folders: DashboardInboxFolder[]
  labelIds: string[]
  read: DashboardInboxFlag | null
  assigneeId: string | null
  search: DashboardThreadSearch
}

export interface DashboardInboxLabel {
  id: string
  name: string
  color: string
  createdAt: number
}

export interface DashboardInboxAgent {
  instructions: string | null
  tone: DashboardInboxTone | null
  actions: DashboardInboxAction[]
}

export interface DashboardInboxRow extends DashboardRow {
  address: string
  domain: string
  name: string
  fromName: string | null
  agent: DashboardInboxAgent
  labels: DashboardInboxLabel[]
  receivingAddress: string | null
  forwardedAt: number | null
  blocked: string[]
  editedAt: number
  lastReceivedAt: number | null
}

export interface DashboardArrivalPlace {
  inbox: DashboardInboxRow | null
  workspaceId: string
  to: string
  domain: string
  forwarded: boolean
}

export interface DashboardBlockChange {
  block?: string[]
  unblock?: string[]
}

export interface DashboardInboxPeople {
  from: string
  to: string[]
  cc: string[]
  bcc: string[]
}

export interface DashboardInboxFile {
  id: string
  filename: string
  contentType: string | null
  size: number | null
  contentId: string | null
  key: string | null
}

export interface DashboardInboxFileRead {
  filename: string
  contentType: string | null
  contentId: string | null
  bytes: DashboardBytes
}

export interface DashboardLetterFile {
  read: DashboardInboxFileRead
  kept: DashboardInboxFile | null
}

export interface DashboardLetterBody {
  html: string | null
  text: string | null
}

export interface DashboardHtmlComment {
  remove(): unknown
}

export interface DashboardHtmlElement extends DashboardHtmlComment {
  tagName: string
  getAttribute(name: string): string | null
  setAttribute(name: string, value: string): unknown
  removeAndKeepContent(): unknown
}

export interface DashboardHtmlElementReader {
  element: (element: DashboardHtmlElement) => void
}

export interface DashboardHtmlCommentReader {
  comments: (comment: DashboardHtmlComment) => void
}

export interface DashboardHtmlReader {
  on(selector: string, reader: DashboardHtmlElementReader): DashboardHtmlReader
  onDocument(reader: DashboardHtmlCommentReader): DashboardHtmlReader
  transform(response: Response): Response
}

export interface DashboardHtmlRuntime {
  HTMLRewriter: new () => DashboardHtmlReader
}

export interface DashboardInboxLetter extends DashboardLetterBody {
  threadId: string
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  headers: Record<string, string>
  files: DashboardLetterFile[]
  key: string | null
  emailId: string | null
}

export interface DashboardInboxPlaced {
  inbox: DashboardInboxRow
  thread: DashboardInboxThreadRow
}

export interface DashboardDraftAnchor {
  thread: DashboardInboxThreadRow
  link: DashboardInboxEmailRow | null
}

export interface DashboardAnsweredEmail extends DashboardInboxPlaced {
  link: DashboardInboxEmailRow
}

export interface DashboardLetterShown {
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
}

export interface DashboardAnswerParts extends DashboardAnsweredEmail, DashboardLetterShown {}

export interface DashboardDraftReady {
  inbox: DashboardInboxRow
  draft: DashboardInboxDraftRow
  forwards: boolean
}

export interface DashboardNamedRecord {
  type: string
  host: string
}

export interface DashboardRecordedDomain<Record extends DashboardNamedRecord> {
  name: string
  records: readonly Record[]
}

export interface DashboardEmailPeople {
  direction: DashboardInboxDirection
  from: string
  to: readonly string[]
  cc: readonly string[]
  replyTo: readonly string[]
}

export interface DashboardAnswerPeople {
  to: string[]
  cc: string[]
}

export interface DashboardLetterReceipt<Shown> {
  shown: Shown
  forwards: boolean
}

export interface DashboardLetterCall {
  name: string
  input: Record<string, unknown>
}

export interface DashboardLetterDone {
  joined: DashboardInboxJoined
  forwards: boolean
}

export interface DashboardDraftReceipt {
  id: string
  made: boolean
}

export interface DashboardDraftOpened {
  draft: DashboardInboxDraftRow
  made: boolean
}

export interface DashboardDraftFill extends DashboardLetterBody {
  kind: DashboardDraftKind
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  files: DashboardInboxFile[]
  withFiles: boolean
}

export interface DashboardInboxFind {
  from: string
  to: string
  cc: string
  bcc: string
}

export interface DashboardInboxThreadRow extends DashboardRow, DashboardInboxPeople {
  startedAt: number
  inboxId: string
  subject: string
  topic: string
  folder: DashboardInboxFolder
  shelf: string
  waiting: string | null
  sentIn: string | null
  read: DashboardInboxFlag
  readUpTo: number
  unreadUpTo: number
  joinedUpTo: number
  labelIds: string[]
  assigneeId: string
  emails: number
  filed: DashboardInboxFlag
  snippet: string
  people: string[]
  lastEmailId: string
  lastArrivedAt: number | null
  lastSentAt: number | null
  drafts: number
  verified: boolean
  dueAt: number | null
}

export interface DashboardInboxEmailRow extends DashboardRow, DashboardInboxPeople {
  inboxId: string
  threadId: string
  direction: DashboardInboxDirection
  joinedAt: number
  messageId: string | null
  references: string[]
  replyTo: string[]
  subject: string
  snippet: string
  excerpt: string
  bodySize: number
  find: DashboardInboxFind
  files: DashboardInboxFile[]
  fileNames: string[]
  filed: DashboardInboxFlag
  mode: DashboardMode
  spam: boolean
  senderCheck: DashboardSenderCheck | null
  newcomer: boolean
  automatic: boolean
  draftId: string | null
  source: DashboardInboxSource
  author: string | null
  step: DashboardInboxStep | null
  attempts: number
  headersAt: string | null
  headersUntil: number | null
  dueAt: number | null
}

export interface DashboardInboxDraftRow extends DashboardRow {
  startedAt: number
  inboxId: string
  openIn: string | null
  threadId: string | null
  emailId: string | null
  kind: DashboardDraftKind
  state: DashboardDraftState
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  snippet: string
  html: string | null
  text: string | null
  files: DashboardInboxFile[]
  withFiles: boolean
  source: DashboardInboxSource
  author: string | null
  sentAt: number | null
  sentId: string | null
}

export interface DashboardInboxNoteRow extends DashboardRow {
  inboxId: string
  threadId: string
  text: string
  author: string
  userId: string | null
  source: DashboardInboxSource
}

export interface DashboardMailHeaders {
  references: string[]
  replyTo: string[]
  to: string[]
  cc: string[]
  automatic: boolean
}

export interface DashboardInboxJoining {
  threadId: string | null
  source: DashboardInboxSource
  author: string | null
  files: DashboardInboxFile[]
}

export interface DashboardInboxJoined {
  inbox: DashboardInboxRow
  thread: DashboardInboxThreadRow
  link: DashboardInboxEmailRow
  opened: boolean
}

export interface DashboardInboxPlace {
  folder?: DashboardInboxFolder
  read?: DashboardInboxFlag
}

export interface DashboardThreadChange {
  folder?: DashboardInboxMove
  read?: boolean
  labelIds?: string[]
  addLabelIds?: string[]
  removeLabelIds?: string[]
  assigneeId?: string
}

export interface DashboardInboxAuthor {
  source: DashboardInboxSource
  author: string | null
  userId: string | null
  email: string | null
}

export interface DashboardInboxStart extends Pick<DashboardInboxRow, 'labels' | 'agent'> {
  early: boolean
}

export interface DashboardInboxShown {
  unread: number
  drafts: number
  domainId: string | null
  receiving: boolean
  agentPausedUntil: number | null
}

export interface DashboardThreadFileMeta {
  id: string
  filename: string
  mimeType: string | null
  size: number | null
  contentId: string | null
}

export interface DashboardThreadFile extends DashboardThreadFileMeta {
  downloadUrl: string | null
  inlineUrl: string | null
  reason: string | null
}

export interface DashboardInboxRawLink {
  link: string
  expiresAt: number
}

export interface DashboardThreadBody {
  text: string | null
  html: string | null
  reason: string | null
  status: DashboardEmailStatus | null
  files: DashboardThreadFile[]
}
