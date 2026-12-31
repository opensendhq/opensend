import type { DashboardStarterStyle } from '#api/types/types/dashboard-starters'
import type { OpenSendMethod } from '@open-send/sdk/types/interfaces/client'
import type { OpenSendNamespaces } from '@open-send/sdk/types/types/client'

export interface DashboardDocsClient {
  namespaces: OpenSendNamespaces
  raw: (method: OpenSendMethod, input: unknown) => Promise<unknown>
}

export interface DashboardDocsField {
  path: string
  depth: number
  type: string
  required: boolean
  description: string
  values?: string[]
  note?: string
}

export interface DashboardDocsExample {
  curl: string
  sdk: string | null
  python: string | null
  ruby: string | null
  go: string | null
  php: string | null
  java: string | null
  dotnet: string | null
  rust: string | null
  cli: string | null
  mcp: string | null
  response: string
}

export interface DashboardDocsMethodSummary {
  name: string
  call: string
  title: string
  verb: string
  path: string
  scope: string
  alsoNeeds: string | null
  effect: string
  tool: string | null
  command: string | null
  sdk: boolean
  signedIn: boolean
}

export interface DashboardDocsSample {
  name: string
  title: string
  description: string
  verb: string
  path: string
  effect: string
  example: DashboardDocsExample
}

export interface DashboardDocsMethod extends DashboardDocsMethodSummary, DashboardDocsSample {
  namespace: string
  input: DashboardDocsField[]
  output: DashboardDocsField[]
}

export interface DashboardDocsResourceCopy {
  title: string
  summary: string
}

export interface DashboardDocsResource extends DashboardDocsResourceCopy {
  id: string
  namespace: string
  methods: DashboardDocsMethodSummary[]
}

export interface DashboardDocsScope {
  id: string
  description: string
  access: string[]
  roles: string[]
  methods: string[]
}

export interface DashboardDocsError {
  code: string
  status: number
  type: string
  message: string
}

export interface DashboardDocsEvent {
  type: string
  description: string
  payload: string
}

export interface DashboardDocsDelivery {
  headers: Record<string, string>
  body: string
  secret: string
}

export interface DashboardDocsSdkCode {
  code: string
  message: string
}

export interface DashboardDocsSdkFacts {
  package: string
  version: string
  node: string
  keyEnv: string
  urlEnv: string
  timeoutSeconds: number
  toleranceSeconds: number
  signatureHeader: string
  keyed: string[]
  codes: DashboardDocsSdkCode[]
}

export interface DashboardDocsLanguageFacts {
  package: string
  module: string
  version: string
  floor: string
  keyEnv: string
  urlEnv: string
  timeoutSeconds: number
  toleranceSeconds: number
  signatureHeader: string
  codes: DashboardDocsSdkCode[]
}

export interface DashboardDocsLaravelFacts {
  package: string
  module: string
  version: string
  floor: string
  frameworks: string[]
  mailer: string
  configTag: string
  keyEnv: string
  urlEnv: string
  secretEnv: string
  webhookPath: string
  timeoutSeconds: number
  toleranceSeconds: number
  signatureHeader: string
}

export interface DashboardDocsLanguages {
  python: DashboardDocsLanguageFacts
  ruby: DashboardDocsLanguageFacts
  go: DashboardDocsLanguageFacts
  php: DashboardDocsLanguageFacts
  java: DashboardDocsLanguageFacts
  dotnet: DashboardDocsLanguageFacts
  rust: DashboardDocsLanguageFacts
}

export interface DashboardDocsCliKind {
  kind: string
  hint: string
}

export interface DashboardDocsCliFlag {
  flag: string
  meaning: string
}

export interface DashboardDocsCliExit {
  code: number
  error: string | null
  meaning: string
}

export interface DashboardDocsCliClient {
  id: string
  typed: string
  name: string
  how: string
  config: string
}

export interface DashboardDocsCliFacts {
  bin: string
  package: string
  version: string
  usage: string
  configHomeEnv: string
  configFolder: string
  configName: string
  defaultProfile: string
  mcpServe: string
  kinds: DashboardDocsCliKind[]
  flags: DashboardDocsCliFlag[]
  exits: DashboardDocsCliExit[]
  clients: DashboardDocsCliClient[]
}

export interface DashboardDocsSnippets {
  sdkSetup: string
  sdkOptions: string
  firstEmail: string
  sdkCalls: string
  sdkErrors: string
  sdkIdempotent: string
  webhookHandler: string
  eventFromPayment: string
  branchByPlan: string
  sendAttachments: string
  sendTemplate: string
  sendReceipt: string
  trialEnding: string
  templateDesign: string
  templateStarter: string
  broadcastStarter: string
  cliCommands: string
  cliRelease: string
  mcpCall: string
  mcpCheck: string
  pythonSetup: string
  pythonOptions: string
  pythonFirstEmail: string
  pythonCalls: string
  pythonErrors: string
  pythonWebhook: string
  rubySetup: string
  rubyOptions: string
  rubyFirstEmail: string
  rubyCalls: string
  rubyErrors: string
  rubyWebhook: string
  goSetup: string
  goOptions: string
  goFirstEmail: string
  goCalls: string
  goErrors: string
  goWebhook: string
  phpSetup: string
  phpOptions: string
  phpFirstEmail: string
  phpCalls: string
  phpErrors: string
  phpWebhook: string
  javaSetup: string
  javaOptions: string
  javaFirstEmail: string
  javaCalls: string
  javaErrors: string
  javaWebhook: string
  dotnetSetup: string
  dotnetOptions: string
  dotnetFirstEmail: string
  dotnetCalls: string
  dotnetErrors: string
  dotnetWebhook: string
  rustSetup: string
  rustOptions: string
  rustFirstEmail: string
  rustCalls: string
  rustErrors: string
  rustWebhook: string
  laravelMailer: string
  laravelSend: string
  laravelFacade: string
  laravelWebhook: string
}

export interface DashboardDocsCounts {
  scopes: number
  kinds: number
  errors: number
  events: number
}

export interface DashboardDocsSetups {
  python: string
  ruby: string
  go: string
  php: string
  java: string
  dotnet: string
  rust: string
}

export interface DashboardDocsFacts {
  sdk: DashboardDocsSdkFacts
  languages: DashboardDocsLanguages
  laravel: DashboardDocsLaravelFacts
  cli: DashboardDocsCliFacts
  counts: DashboardDocsCounts
  setups: DashboardDocsSetups
}

export interface DashboardDocsIndex extends DashboardDocsFacts {
  resources: DashboardDocsResource[]
  scopes: DashboardDocsScope[]
  kinds: DashboardDocsError[]
  errors: DashboardDocsError[]
  events: DashboardDocsEvent[]
  delivery: DashboardDocsDelivery
  snippets: DashboardDocsSnippets
}

export interface DashboardDocsStarterPick {
  id: string
  style: DashboardStarterStyle
}

export interface DashboardDocsStarter {
  id: string
  name: string
  description: string
  category: string
  style: string
  html: string
}

export interface DashboardDocsStarters {
  total: number
  looks: number
  items: DashboardDocsStarter[]
}

export interface DashboardDocsReference {
  index: DashboardDocsIndex
  methods: Record<string, DashboardDocsMethod[]>
  hosted: DashboardDocsMethod[]
  starters: DashboardDocsStarters
}

export interface DashboardDocsSent {
  verb: string
  url: string
  body: string | null
  headers: Record<string, string>
}

export interface DashboardDocsRun {
  sent: DashboardDocsSent
  status: number
  body: unknown
  signedIn: boolean
}

export interface DashboardDocsStep {
  call: string
  input: Record<string, unknown>
}

export interface DashboardDocsRendered {
  code: string
  argv: string[]
}

export interface DashboardDocsLimit {
  text: string
  values: Array<string | number>
}

export interface DashboardDocsInboxForwarding {
  address: string
  name: string
  forwarding: boolean
}

export interface DashboardDocsInboxBlocking {
  block: string[]
}

export interface DashboardDocsContactForm {
  from: string
  to: string
  replyTo: string
  subject: string
  text: string
}
