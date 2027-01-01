import type {
  DmarcAdviceId,
  DmarcCheckState,
  DmarcDisposition,
  DmarcFileError,
  DmarcForm,
  DmarcRowKind,
} from '@/types/types/dmarc-report'

export interface DmarcForms {
  RFC7489: 'rfc7489'
  RFC9990: 'rfc9990'
}

export interface DmarcDispositions {
  NONE: 'none'
  QUARANTINE: 'quarantine'
  REJECT: 'reject'
}

export interface DmarcCheckStates {
  ALIGNED: 'aligned'
  OTHER_DOMAIN: 'other-domain'
  FAILED: 'failed'
  ABSENT: 'absent'
}

export interface DmarcRowKinds {
  BOTH: 'both'
  DKIM_ONLY: 'dkim-only'
  SPF_ONLY: 'spf-only'
  UNALIGNED: 'unaligned'
  CHANGED: 'changed'
  NEITHER: 'neither'
}

export interface DmarcAdviceIds {
  UNREAD: 'unread'
  NONE_CLEAN: 'none-clean'
  NONE_FAILING: 'none-failing'
  QUARANTINE_CLEAN: 'quarantine-clean'
  QUARANTINE_FAILING: 'quarantine-failing'
  REJECT_CLEAN: 'reject-clean'
  REJECT_FAILING: 'reject-failing'
}

export interface DmarcFileErrors {
  EMPTY: 'empty'
  TOO_BIG: 'too-big'
  UNPACKS_TOO_BIG: 'unpacks-too-big'
  TOO_MANY: 'too-many'
  DAMAGED: 'damaged'
  LOCKED: 'locked'
  ZIP_KIND: 'zip-kind'
  ZIP_WITHOUT: 'zip-without'
  EMAIL_WITHOUT: 'email-without'
  NOT_A_REPORT: 'not-a-report'
  OTHER_XML: 'other-xml'
  FAILURE_REPORT: 'failure-report'
  TLS_REPORT: 'tls-report'
  CUT_OFF: 'cut-off'
  BROKEN: 'broken'
  ENTITIES: 'entities'
  UNREADABLE: 'unreadable'
}

export interface DmarcReason {
  type: string
  comment: string
}

export interface DmarcSignature {
  domain: string
  selector: string
  result: string
  detail: string
}

export interface DmarcSender {
  domain: string
  scope: string
  result: string
  detail: string
}

export interface DmarcPolicy {
  domain: string
  policy: string
  subdomains: string
  missing: string
  dkimMode: string
  spfMode: string
  percent: string
  failure: string
  testing: string
  discovery: string
}

export interface DmarcRecord {
  address: string
  count: number
  disposition: DmarcDisposition
  dkimAligned: boolean
  spfAligned: boolean
  reasons: DmarcReason[]
  from: string
  envelopeFrom: string
  envelopeTo: string
  signatures: DmarcSignature[]
  senders: DmarcSender[]
}

export interface DmarcReport {
  form: DmarcForm
  reporter: string
  email: string
  contact: string
  reportId: string
  begin: number | null
  end: number | null
  notes: string[]
  generator: string
  policy: DmarcPolicy
  records: DmarcRecord[]
}

export interface DmarcReadReports {
  reports: DmarcReport[]
  error: DmarcFileError | null
  line: number | null
}

export interface DmarcBudget {
  bytes: number
  files: number
}

export interface DmarcTexts {
  texts: string[]
  error: DmarcFileError | null
}

export interface DmarcZipEntry {
  name: string
  locked: boolean
  method: number
  start: number
  size: number
}

export interface DmarcEmailPart {
  kind: string
  encoding: string
  lines: string[]
}

export interface DmarcEmail {
  parts: DmarcEmailPart[]
  failure: boolean
}

export interface DmarcCheck {
  state: DmarcCheckState
  domain: string
  detail: string
  result: string
  others: number
}

export interface DmarcRow {
  id: string
  address: string
  count: number
  passes: boolean
  kind: DmarcRowKind
  disposition: DmarcDisposition
  from: string
  dkim: DmarcCheck
  spf: DmarcCheck
  record: DmarcRecord
  reporters: string[]
}

export interface DmarcDomainView {
  domain: string
  policy: DmarcPolicy
  changed: boolean
  messages: number
  failing: number
  days: number
  advice: DmarcAdviceId
}

export interface DmarcView {
  reports: DmarcReport[]
  repeated: number
  reporters: string[]
  domains: DmarcDomainView[]
  begin: number | null
  end: number | null
  messages: number
  passing: number
  quarantined: number
  rejected: number
  rows: DmarcRow[]
}
