import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardMcpConnection } from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardAskDocsRead,
  DashboardAskFileKind,
  DashboardAskFileType,
} from '#api/types/types/dashboard-ask'
import type {
  DashboardAskRole,
  DashboardChangeState,
  DashboardEffect,
} from '#api/types/types/dashboard-sets'
import type { ModelMessage } from 'ai'

export interface DashboardAskStep {
  call: string
  title: string
  ok: boolean
}

export interface DashboardAskProposal {
  call: string
  title: string
  description: string
  effect: DashboardEffect
  input: Record<string, unknown>
  shown?: Record<string, unknown>
  batch?: Record<string, unknown>[]
}

export interface DashboardAskFileNote {
  name: string
  size: number
}

export interface DashboardChatChange {
  call: string
  title: string
  description: string
  effect: DashboardEffect
  input: Record<string, unknown>
  shown?: Record<string, unknown>
  batch?: Record<string, unknown>[]
  state: DashboardChangeState
  fault?: string
}

export interface DashboardChatEntry {
  id: string
  role: DashboardAskRole
  text?: string
  files?: DashboardAskFileNote[]
  steps?: DashboardAskStep[]
  change?: DashboardChatChange
  fault?: string
  off?: boolean
}

export interface DashboardChatRow extends DashboardRow {
  userId: string
  title: string
  entries: DashboardChatEntry[]
}

export interface DashboardAskBatchInput {
  order: number
  input: Record<string, unknown>
}

export interface DashboardAskTurn {
  steps: DashboardAskStep[]
  proposal: DashboardAskProposal | null
  fault: unknown
  batching: boolean
  asked: number
  inputs: DashboardAskBatchInput[]
  open: Set<string>
}

export interface DashboardAskDocsPage {
  path: string
  title: string
}

export interface DashboardAskDocsSection {
  title: string
  lines: string[]
}

export interface DashboardAskDocsParts {
  start: string[]
  sections: DashboardAskDocsSection[]
}

export interface DashboardAskAsked {
  connection: DashboardMcpConnection
  docs: DashboardAskDocsRead | null
  ahead: string[]
  system: string
  messages: ModelMessage[]
  batching: boolean
  signal: AbortSignal
}

export interface DashboardAskAttempt {
  turn: DashboardAskTurn
  text: string | null
}

export interface DashboardAskFacts {
  product: string
  workspace: string
  person: string
  day: string
  page: string
  tools: string
  catalog: string[]
  role: string
  plan: string
  selfHosted: boolean
  docs: boolean
  files: boolean
  untracked: string | null
}

export interface DashboardAskFileKinds {
  TEXT: 'text'
  IMAGE: 'image'
  DOCUMENT: 'document'
}

export interface DashboardAskFileTypes {
  PLAIN: 'text/plain'
  CSV: 'text/csv'
  JSON: 'application/json'
  MARKDOWN: 'text/markdown'
  HTML: 'text/html'
  EMAIL: 'message/rfc822'
  PNG: 'image/png'
  JPEG: 'image/jpeg'
  WEBP: 'image/webp'
  GIF: 'image/gif'
  PDF: 'application/pdf'
  XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}

export interface DashboardXlsxPaths {
  WORKBOOK: 'xl/workbook.xml'
  RELATIONS: 'xl/_rels/workbook.xml.rels'
  STRINGS: 'xl/sharedStrings.xml'
  FOLDER: 'xl/'
}

export interface DashboardXlsxCellTypes {
  SHARED: 's'
  INLINE: 'inlineStr'
  BOOLEAN: 'b'
}

export interface DashboardZipEntry {
  name: string
  method: number
  size: number
  offset: number
}

export interface DashboardZipArchive {
  bytes: Uint8Array
  entries: Map<string, DashboardZipEntry>
  left: number
}

export interface DashboardAskFileFacts {
  name: string
  type: string
  bytes: number
}

export interface DashboardAskFile {
  name: string
  type?: string
  content: string
}

export interface DashboardAskFileChecked {
  file: DashboardAskFile
  type: DashboardAskFileType
  kind: DashboardAskFileKind
  bytes: number
}

export interface DashboardAskShownText {
  text: string
  hidden: boolean
}

export interface DashboardAskProviderRouting {
  data_collection: string
}

export interface DashboardAskRouting {
  provider: DashboardAskProviderRouting
}
