import type { DashboardSettingsPageProps } from '@/types/interfaces/dashboard'
import type { DashboardSettingsTab, DashboardSettingsView } from '@/types/types/dashboard'
import type {
  DocsBlock,
  DocsFace,
  DocsFieldPlace,
  DocsMarkdown,
  DocsScene,
  DocsSceneMark,
  DocsSearchKind,
  DocsTab,
  DocsTesterAuth,
  DocsView,
} from '@/types/types/docs'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DashboardScreen } from '@/types/types/dashboard'
import type { HomepageIcon } from '@/types/types/homepage'
import type { Icon } from '@phosphor-icons/react'
import type {
  DashboardDocsField,
  DashboardDocsMethod,
  DashboardDocsMethodSummary,
  DashboardDocsResource,
} from '@repo/api/types/interfaces/dashboard-docs'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'
import type { PixelTallyGroup } from '@repo/ui/types/interfaces/pixel'
import type { StudioBack } from '@repo/ui/types/interfaces/shell'
import type { ResponsiveTableGroup } from '@repo/ui/types/interfaces/ui'
import type { Language } from '@repo/ui/types/types/docs'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { ReactNode } from 'react'

export interface DocsBlockKinds {
  TEXT: 'text'
  LIST: 'list'
  STEPS: 'steps'
  CODE: 'code'
  SAMPLES: 'samples'
  NOTE: 'note'
  TABLE: 'table'
  VIEW: 'view'
  WALKTHROUGH: 'walkthrough'
  TALLY: 'tally'
}

export interface DocsScenes {
  DOMAINS: 'domains'
  DOMAIN_ADD: 'domain-add'
  DOMAIN_PENDING: 'domain-pending'
  DOMAIN_VERIFIED: 'domain-verified'
  API_KEYS: 'api-keys'
  API_KEY_CREATE: 'api-key-create'
  API_KEY_SHOWN: 'api-key-shown'
  API_KEY_TEST: 'api-key-test'
  API_KEY_TEST_SHOWN: 'api-key-test-shown'
  EMAILS: 'emails'
  EMAIL_SEND: 'email-send'
  EMAIL_SENT: 'email-sent'
  RECEIVED: 'received'
  RECEIVED_EMAIL: 'received-email'
  SUPPRESSED: 'suppressed'
  SUPPRESSION_ADD: 'suppression-add'
  SUPPRESSED_ADDED: 'suppressed-added'
  WEBHOOKS: 'webhooks'
  WEBHOOK_ADD: 'webhook-add'
  WEBHOOK_SECRET: 'webhook-secret'
  WEBHOOK_DELIVERIES: 'webhook-deliveries'
  TEMPLATES: 'templates'
  TEMPLATE_STUDIO: 'template-studio'
  AUDIENCES: 'audiences'
  AUDIENCE: 'audience'
  BROADCAST_NEW: 'broadcast-new'
  BROADCAST_STUDIO: 'broadcast-studio'
  AUTOMATIONS: 'automations'
  AUTOMATION_NEW: 'automation-new'
  AUTOMATION_STUDIO: 'automation-studio'
  AUTOMATION_ACTIVE: 'automation-active'
  IMPORT_KEY: 'import-key'
  IMPORT_PICK: 'import-pick'
  IMPORT_REPORT: 'import-report'
  AUTHORIZE_CLI: 'authorize-cli'
  AUTHORIZE_MCP: 'authorize-mcp'
  SETUP: 'setup'
  SETUP_SENDING: 'setup-sending'
  LOGS: 'logs'
  LOG: 'log'
  TEAM: 'team'
  TEAM_INVITE: 'team-invite'
  TWO_FACTOR: 'two-factor'
  TWO_FACTOR_SETUP: 'two-factor-setup'
  SECURITY: 'security'
  EMAIL_SCHEDULED: 'email-scheduled'
  DOMAIN_TRACKING: 'domain-tracking'
  TEMPLATE_VERSIONS: 'template-versions'
  PROPERTIES: 'properties'
  PROPERTY_NEW: 'property-new'
  TOPICS: 'topics'
  TOPIC_NEW: 'topic-new'
  EVENTS: 'events'
  EVENT_SEND: 'event-send'
  AUTOMATION_RUNS: 'automation-runs'
  AUTOMATION_RUN: 'automation-run'
  API_KEY_ENROLL: 'api-key-enroll'
  USAGE: 'usage'
  API_KEY_LIST: 'api-key-list'
  API_KEY_REVOKE: 'api-key-revoke'
  SERVER_SETTINGS: 'server-settings'
  EMAILS_TEST: 'emails-test'
  EMAILS_TEST_ONLY: 'emails-test-only'
  EMAIL_TEST: 'email-test'
  ASK: 'ask'
  ASK_ANSWER: 'ask-answer'
  ASK_CHANGE: 'ask-change'
  ASK_FILE: 'ask-file'
  UNSUBSCRIBE_ASK: 'unsubscribe-ask'
  UNSUBSCRIBE_DONE: 'unsubscribe-done'
  UNSUBSCRIBE_TOPICS: 'unsubscribe-topics'
  EMAIL_SEND_TOPIC: 'email-send-topic'
  EMAIL_TOPIC: 'email-topic'
  AUTOMATION_EMAIL_STEP: 'automation-email-step'
  INBOXES: 'inboxes'
  INBOX_ADD: 'inbox-add'
  INBOX: 'inbox'
  THREAD: 'thread'
  INBOX_AGENT: 'inbox-agent'
  THREAD_DRAFT: 'thread-draft'
}

export interface DocsSceneMarks {
  ADD_DOMAIN: 'add-domain'
  CREATE_SUBMIT: 'create-submit'
  CREATE_FIELDS: 'create-fields'
  DNS_RECORDS: 'dns-records'
  CHECK_DOMAIN: 'check-domain'
  CREATE_KEY: 'create-key'
  CREATE_KEY_FIELDS: 'create-key-fields'
  CREATE_KEY_SUBMIT: 'create-key-submit'
  COPY_SECRET: 'copy-secret'
  SEND_EMAIL: 'send-email'
  EMAIL_KIND: 'email-kind'
  EMAIL_EVENTS: 'email-events'
  RECEIVED_LIST: 'received-list'
  RECEIVED_FACTS: 'received-facts'
  RECEIVED_FILES: 'received-files'
  RECEIVED_DELETE: 'delete-received'
  SUPPRESS_ADDRESS: 'suppress-address'
  SUPPRESSED_LIST: 'suppressed-list'
  ADD_WEBHOOK: 'add-webhook'
  WEBHOOK_DELIVERIES: 'webhook-deliveries'
  NEW_TEMPLATE: 'new-template'
  TEST_TEMPLATE: 'test-template'
  PUBLISH_TEMPLATE: 'publish-template'
  NEW_AUDIENCE: 'new-audience'
  ADD_CONTACT: 'add-contact'
  NEW_BROADCAST: 'new-broadcast'
  TEST_BROADCAST: 'test-broadcast'
  SEND_BROADCAST: 'send-broadcast'
  CREATE_AUTOMATION: 'create-automation'
  TEST_AUTOMATION: 'test-automation'
  PUBLISH_AUTOMATION: 'publish-automation'
  AUTOMATION_TOGGLE: 'automation-toggle'
  IMPORT_LOOK: 'import-look'
  IMPORT_START: 'import-start'
  IMPORT_REPORT: 'import-report'
  AUTHORIZE_ACCESS: 'authorize-access'
  AUTHORIZE_ALLOW: 'authorize-allow'
  SETUP_FIELDS: 'setup-fields'
  SETUP_SUBMIT: 'setup-submit'
  SERVER_SENDING: 'server-sending'
  LOGS_LIST: 'logs-list'
  LOG_REASON: 'log-reason'
  INVITE: 'invite'
  INVITE_SUBMIT: 'invite-submit'
  TWO_FACTOR_ON: 'two-factor-on'
  TWO_FACTOR_SETUP: 'two-factor-setup'
  TWO_FACTOR_CONFIRM: 'two-factor-confirm'
  REQUIRE_TWO_FACTOR: 'require-two-factor'
  MOVE_EMAIL: 'move-email'
  CANCEL_EMAIL: 'cancel-email'
  OPEN_TRACKING: 'open-tracking'
  CLICK_TRACKING: 'click-tracking'
  TEMPLATE_VERSIONS: 'template-versions'
  RESTORE_TEMPLATE_VERSION: 'restore-template-version'
  NEW_PROPERTY: 'new-property'
  NEW_TOPIC: 'new-topic'
  SEND_EVENT: 'send-event'
  SEND_EVENT_FIELDS: 'send-event-fields'
  SEND_EVENT_SUBMIT: 'send-event-submit'
  RUNS_LIST: 'runs-list'
  RUN_STEPS: 'run-steps'
  ENROLL_KEY_FIELDS: 'enroll-key-fields'
  ENROLL_KEY_SUBMIT: 'enroll-key-submit'
  USAGE_METERS: 'usage-meters'
  API_KEY_LIST: 'api-key-list'
  REVOKE_KEY: 'revoke-key'
  SERVER_SIGN_UPS: 'server-sign-ups'
  SERVER_LIMITS: 'server-limits'
  EMAIL_LIST: 'email-list'
  EMAIL_MODE: 'email-mode'
  TEST_EMAIL: 'test-email'
  ASK: 'ask'
  ASK_ANSWER: 'ask-answer'
  UNSUBSCRIBE_CONFIRM: 'unsubscribe-confirm'
  UNSUBSCRIBE_DONE: 'unsubscribe-done'
  UNSUBSCRIBE_REASON: 'unsubscribe-reason'
  UNSUBSCRIBE_AGAIN: 'unsubscribe-again'
  UNSUBSCRIBE_TOPICS: 'unsubscribe-topics'
  UNSUBSCRIBE_ALL: 'unsubscribe-all'
  EMAIL_TOPIC: 'email-topic'
  EMAIL_FACTS: 'email-facts'
  STEP_TOPIC: 'step-topic'
  NEW_INBOX: 'new-inbox'
  THREAD_LIST: 'thread-list'
  THREAD_SIDE: 'thread-side'
  THREAD_REPLY: 'reply'
  AGENT_INSTRUCTIONS: 'agent-instructions'
  AGENT_ACTIONS: 'agent-actions'
  SAVE_AGENT: 'save-agent'
  THREAD_DRAFT: 'thread-draft'
}

export interface DocsWalkthroughStep {
  id: string
  title: string
  text: string
  scene: DocsScene
  mark: DocsSceneMark
  icon?: Icon
}

export interface DocsViews {
  RESOURCES: 'resources'
  SCOPES: 'scopes'
  KINDS: 'kinds'
  ERRORS: 'errors'
  EVENTS: 'events'
  METHODS: 'methods'
  COMMANDS: 'commands'
  TOOLS: 'tools'
  PLANS: 'plans'
  LANGUAGES: 'languages'
  FRAMEWORKS: 'frameworks'
  PLATFORMS: 'platforms'
  DNS_REGISTRARS: 'dns-registrars'
  DNS_CLOUDS: 'dns-clouds'
}

export interface DocsSurfaces {
  SDK: 'sdk'
  CLI: 'cli'
  MCP: 'mcp'
}

export interface DocsTextBlock {
  kind: DocsBlockKinds['TEXT']
  text: string
}

export interface DocsListBlock {
  kind: DocsBlockKinds['LIST']
  items: string[]
}

export interface DocsStepsBlock {
  kind: DocsBlockKinds['STEPS']
  items: string[]
}

export interface DocsCodeBlock {
  kind: DocsBlockKinds['CODE']
  language: Language
  code: string
  caption?: string
  fold?: boolean
}

export interface DocsSamplesBlock {
  kind: DocsBlockKinds['SAMPLES']
  samples: CodeSample[]
}

export interface DocsNoteBlock {
  kind: DocsBlockKinds['NOTE']
  text: string
}

export interface DocsTableBlock {
  kind: DocsBlockKinds['TABLE']
  label: string
  head: string[]
  rows: string[][]
  wide?: boolean
}

export interface DocsTallyBlock {
  kind: DocsBlockKinds['TALLY']
  caption: string
  unit: string
  head: [label: string, value: string]
  groups: PixelTallyGroup[]
  total?: number
  lines?: number
  code?: boolean
}

export interface DocsViewBlock {
  kind: DocsBlockKinds['VIEW']
  view: DocsView
}

export interface DocsWalkthroughBlock {
  kind: DocsBlockKinds['WALKTHROUGH']
  label: string
  tone: FeatureTone
  steps: DocsWalkthroughStep[]
}

export interface DocsWalkthroughProps {
  block: DocsWalkthroughBlock
  links?: Record<string, string>
}

export interface DocsSceneFocus {
  mark: DocsSceneMark
  step: number
}

export interface DocsWalkthroughPictureProps extends DocsSceneFocus {
  scene: DocsScene
}

export interface DocsWalkthroughMarkProps extends DocsSceneFocus {
  id: DocsSceneMark
  className?: string
  children: ReactNode
}

export interface DocsSceneSettingsPageProps extends DashboardSettingsPageProps {
  tab: DashboardSettingsTab
  view?: DashboardSettingsView
}

export interface DocsSceneWindowProps {
  scene: DocsScene
  children?: ReactNode
}

export interface DocsSceneDialogProps {
  frameTitle: string
  title: string
  description: string
  actions: ReactNode
  page: ReactNode
  wide?: boolean
  children?: ReactNode
}

export interface DocsSceneSheetProps {
  title: string
  page: ReactNode
  children: ReactNode
}

export interface DocsSceneToolCall {
  name: string
  arguments: Record<string, unknown>
}

export interface DocsSceneEmailsPageProps extends DocsSceneFocus {
  mode?: string
}

export interface DocsSceneServerSendingProps extends DocsSceneFocus {
  wide?: boolean
}

export interface DocsSceneSubmitProps extends DocsSceneFocus {
  id: DocsSceneMark
  label: string
  cancel?: string
  destructive?: boolean
}

export interface DocsScenePageProps {
  screen: DashboardScreen
  description: string
  searchLabel: string
  searchPlaceholder: string
  action?: ReactNode
  toolbar?: ReactNode
  tabs?: ReactNode
  eyebrow?: string
  title?: ReactNode
  children: ReactNode
}

export interface DocsSceneSignInProps {
  scene: DocsScene
  title: string
  description: string
  children: ReactNode
}

export interface DocsSceneStudioProps {
  scene: DocsScene
  label: string
  back: StudioBack
  name: string
  meta: ReactNode
  actions: ReactNode
  sheetTitle?: string
  sheet?: ReactNode
  children: ReactNode
}

export interface DocsSceneSuppressedPageProps extends DocsSceneFocus {
  added: boolean
}

export interface DocsSceneWebhooksPageProps extends DocsSceneFocus {
  added: boolean
}

export interface DocsSceneKeyActionProps extends DocsSceneFocus {
  id: DocsSceneMark
  screen: DashboardScreen
}

export interface DocsSceneSecretProps extends DocsSceneFocus {
  frameTitle: string
  title: string
  description: string
  name: string
  value: string
  notice: string
  page: ReactNode
}

export interface DocsSceneCreateProps extends DocsWalkthroughPictureProps {
  title: string
  description: string
  submitLabel: string
  fields: DashboardCreateField[]
  values: Record<string, string>
  page: ReactNode
  moreOpen?: boolean
  fieldMark?: DocsSceneMark
}

export interface DocsSection {
  id: string
  title: string
  blocks: DocsBlock[]
}

export interface DocsPageMeta {
  title?: string
  description?: string
}

export interface DocsPageHead {
  slug: string
  label?: string
  title: string
  lede: string
  meta?: DocsPageMeta
}

export interface DocsGuideHead extends DocsPageHead {
  label: string
  mark: string
}

export interface DocsGuideHeads {
  NODEJS: DocsGuideHead
  BUN: DocsGuideHead
  DENO: DocsGuideHead
  PYTHON: DocsGuideHead
  RUBY: DocsGuideHead
  GO: DocsGuideHead
  PHP: DocsGuideHead
  JAVA: DocsGuideHead
  DOTNET: DocsGuideHead
  RUST: DocsGuideHead
  ELIXIR: DocsGuideHead
  NEXTJS: DocsGuideHead
  REACT_ROUTER: DocsGuideHead
  NUXT: DocsGuideHead
  SVELTEKIT: DocsGuideHead
  ASTRO: DocsGuideHead
  TANSTACK_START: DocsGuideHead
  EXPRESS: DocsGuideHead
  HONO: DocsGuideHead
  FASTIFY: DocsGuideHead
  NESTJS: DocsGuideHead
  DJANGO: DocsGuideHead
  FLASK: DocsGuideHead
  FASTAPI: DocsGuideHead
  RAILS: DocsGuideHead
  LARAVEL: DocsGuideHead
  SYMFONY: DocsGuideHead
  SPRING_BOOT: DocsGuideHead
  ASPNET_CORE: DocsGuideHead
  AXUM: DocsGuideHead
  PHOENIX: DocsGuideHead
  CLOUDFLARE_WORKERS: DocsGuideHead
  VERCEL: DocsGuideHead
  NETLIFY: DocsGuideHead
  AWS_LAMBDA: DocsGuideHead
  SUPABASE: DocsGuideHead
  CONVEX: DocsGuideHead
  BETTER_AUTH: DocsGuideHead
}

export interface DocsGuidePart {
  title: string
  blocks: DocsBlock[]
}

export interface DocsGuideParts {
  start?: string
  install?: DocsBlock[]
  key: DocsBlock[]
  send: DocsGuidePart
  more?: DocsSection[]
  webhooks?: DocsGuidePart
  notes: string[]
  next: string[]
}

export interface DocsGuideGroup {
  id: DocsView
  label: () => string
  heads: DocsGuideHead[]
}

export interface DocsListedHead extends DocsPageHead {
  label: string
  mark?: string
}

export interface DocsHeadGroup {
  id: DocsView
  label: () => string
  heads: DocsListedHead[]
}

export interface DocsPage extends DocsPageHead {
  sections: DocsSection[]
  links?: Record<string, string>
}

export interface DocsMoveHeads {
  SENDGRID: DocsGuideHead
  MAILGUN: DocsGuideHead
  POSTMARK: DocsGuideHead
  MAILCHIMP: DocsGuideHead
  CUSTOMER_IO: DocsGuideHead
}

export interface DocsWayHeads {
  PLATFORM: DocsPageHead
  ENGINE: DocsPageHead
  OPENEMAIL: DocsPageHead
  CLOUDFLARE: DocsPageHead
  AMAZON_SES: DocsPageHead
  SMTP: DocsPageHead
}

export interface DocsWaySections {
  WHAT: 'what'
  SETUP: 'setup'
  TOKEN: 'token'
  POLICY: 'policy'
  RECORDS: 'records'
  SERVER_RECORDS: 'server-records'
  MAILBOX: 'mailbox'
  PRODUCTION: 'production'
  COST: 'cost'
  LIMITS: 'limits'
  REGIONS: 'regions'
  MARKETING: 'marketing'
  DELIVERY: 'delivery'
  RECEIVING: 'receiving'
  SUPPRESSIONS: 'suppressions'
  WORKSPACES: 'workspaces'
  DOMAINS: 'domains'
  ACCOUNT: 'account'
  REMOVING: 'removing'
  DIFFERENCES: 'differences'
  SETTINGS: 'settings'
  RELAY: 'relay'
  CLIENT: 'client'
  MESSAGE: 'message'
  REPLIES: 'replies'
  REACH: 'reach'
}

export interface DocsHeads {
  START: DocsPageHead
  QUICKSTARTS: DocsPageHead
  AUTHENTICATION: DocsPageHead
  SANDBOX: DocsPageHead
  SENDING: DocsPageHead
  RECEIVING: DocsPageHead
  INBOXES: DocsPageHead
  DOMAINS: DocsPageHead
  DNS: DocsPageHead
  TEMPLATES: DocsPageHead
  BROADCASTS: DocsPageHead
  AUTOMATIONS: DocsPageHead
  SUPPRESSIONS: DocsPageHead
  WEBHOOKS: DocsPageHead
  CONNECTIONS: DocsPageHead
  MIGRATE: DocsPageHead
  RESEND: DocsGuideHead
  HOSTING: DocsPageHead
  SDK: DocsPageHead
  CLI: DocsPageHead
  CLI_PROFILES: DocsPageHead
  CLI_COMMANDS: DocsPageHead
  CLI_SCRIPTING: DocsPageHead
  MCP: DocsPageHead
  API: DocsPageHead
  ERRORS: DocsPageHead
  LIMITS: DocsPageHead
}

export interface DocsConnectionsSections {
  NO_CODE: 'no-code'
  SIGN_IN_EMAILS: 'sign-in-emails'
  WAREHOUSE: 'warehouse'
}

export interface DocsTabs {
  DOCUMENTATION: 'documentation'
  REFERENCE: 'reference'
  SDK: 'sdk'
  CLI: 'cli'
  MCP: 'mcp'
}

export interface DocsFaces {
  REST: 'rest'
  SDK: 'sdk'
  CLI: 'cli'
  MCP: 'mcp'
}

export interface DocsFaceOption {
  label: () => string
  icon: Icon
}

export interface DocsFaceSwitchProps {
  face: DocsFace
  resource: string
  methods: DashboardDocsMethodSummary[]
  call?: string
  className?: string
}

export interface DocsFieldSection {
  id: string
  title: () => string
  fields: DashboardDocsField[]
}

export interface DocsFieldPlaces {
  PATH: 'path'
  QUERY: 'query'
  BODY: 'body'
}

export interface DocsSearchKinds {
  PAGE: 'page'
  SECTION: 'section'
  RESOURCE: 'resource'
  METHOD: 'method'
  ERROR: 'error'
  EVENT: 'event'
  SCOPE: 'scope'
}

export interface DocsTesterAuths {
  SESSION: 'session'
  KEY: 'key'
}

export interface DocsNavLink {
  to: string
  label: string
  under?: string
}

export interface DocsNavItem {
  to: string
  label: string
  mark?: string
  icon?: HomepageIcon
  caption?: () => string
  aside?: boolean
  verb?: string
  outside?: boolean
  items?: DocsNavItem[]
}

export interface DocsNavGroup {
  id: string
  label: () => string
  items: DocsNavItem[]
}

export interface DocsNavTab {
  id: DocsTab
  label: () => string
  icon: Icon
  to: string
  groups: DocsNavGroup[]
}

export interface DocsResourceArea {
  id: string
  label: () => string
  namespaces: string[]
}

export interface DocsPlace {
  tab: DocsNavTab
  group: DocsNavGroup | null
  parent: DocsNavItem | null
  item: DocsNavItem | null
}

export interface DocsAnchor {
  id: string
  label: string
}

export interface DocsFrameProps {
  children: ReactNode
}

export interface DocsArticleProps {
  title: string
  lede: string
  anchors: DocsAnchor[]
  markdown: DocsMarkdown
  header?: ReactNode
  start?: boolean
  children: ReactNode
}

export interface DocsNavProps {
  tab: DocsNavTab
  onNavigate?: () => void
}

export interface DocsNavRowProps {
  item: DocsNavItem
  path: string
  scope: string
  onNavigate?: () => void
}

export interface DocsNavBranchProps {
  item: DocsNavItem
  path: string
  scope: string
  onNavigate?: () => void
}

export interface DocsTabsProps {
  active: DocsTab
  onNavigate?: () => void
  stacked?: boolean
}

export interface DocsTopBarProps {
  active: DocsTab
  onSearch: () => void
  onMenu: () => void
}

export interface DocsSidebarProps {
  tab: DocsNavTab
  onSearch: () => void
  onNavigate?: () => void
}

export interface DocsSearchButtonProps {
  onSearch: () => void
}

export interface DocsSearchProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DocsSearchEntry {
  id: string
  kind: DocsSearchKind
  to: string
  title: string
  context: string
  verb?: string
  keywords: string[]
  body: string
}

export interface DocsSearchSection {
  key: string
  heading: string
  items: DocsSearchEntry[]
}

export interface DocsSearchRowProps {
  entry: DocsSearchEntry
  query: string
  current?: boolean
}

export interface DocsSearchHint {
  id: string
  keys: string[]
  label: () => string
}

export interface DocsTocProps {
  anchors: DocsAnchor[]
}

export interface DocsTocNavProps {
  anchors: DocsAnchor[]
  className?: string
}

export interface DocsCopyPageProps {
  markdown: DocsMarkdown
}

export interface DocsCopyLabelProps {
  title: string
  line: string
}

export interface DocsFieldsProps {
  label: string
  fields: DashboardDocsField[]
  input: boolean
}

export interface DocsFieldGroup {
  place: DocsFieldPlace
  fields: DashboardDocsField[]
}

export interface DocsMethodDetailProps {
  face: DocsFace
  resource: string
  call: string
}

export interface DocsMethodPageProps {
  method: DashboardDocsMethod
  face: DocsFace
  resource: string
}

export interface DocsSameMethodProps {
  method: DashboardDocsMethod
  face: DocsFace
  resource: string
  className?: string
}

export interface DocsPiece {
  text: string
  quiet: boolean
}

export interface DocsEndpointProps {
  method: DashboardDocsMethod
  face?: DocsFace
  action?: ReactNode
}

export interface DocsTesterProps {
  method: DashboardDocsMethod
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DocsTesterDraft {
  path: Record<string, string>
  query: Record<string, string>
  body: string
}

export interface DocsTesterSample {
  path: Record<string, string>
  query: Record<string, string>
  body: string
}

export interface DocsTesterRequest {
  verb: string
  url: string
  body: string | null
}

export interface DocsTesterShown {
  body: string
  json: boolean
}

export interface DocsTesterAnswer extends DocsTesterShown {
  status: number
  statusText: string
  durationMs: number
  requestId: string | null
}

export interface DocsTesterRun {
  pending: boolean
  answer: DocsTesterAnswer | null
  failed: boolean
}

export interface DocsTesterAccess {
  choice: DocsTesterAuth | null
  choose: (auth: DocsTesterAuth) => void
  key: string
  setKey: (key: string) => void
}

export interface DocsTesterState {
  auth: DocsTesterAuth
  draft: DocsTesterDraft
  sample: DocsTesterSample
  groups: DocsFieldGroup[]
  request: DocsTesterRequest
  curl: string
  problem: string | null
  ready: boolean
  run: DocsTesterRun
  setPath: (name: string, value: string) => void
  setQuery: (name: string, value: string) => void
  setBody: (body: string) => void
  reset: () => void
  send: () => void
}

export interface DocsTesterProviderProps {
  children: ReactNode
}

export interface DocsTesterAccessProps {
  auth: DocsTesterAuth
  email: string | null
}

export interface DocsTesterContentProps {
  method: DashboardDocsMethod
}

export interface DocsTesterFieldsProps {
  place: DocsFieldPlace
  fields: DashboardDocsField[]
  values: Record<string, string>
  samples: Record<string, string>
  onChange: (name: string, value: string) => void
}

export interface DocsTesterBodyProps {
  value: string
  changed: boolean
  onChange: (value: string) => void
  onReset: () => void
}

export interface DocsTesterAnswerProps {
  run: DocsTesterRun
  url: string
  problem: string | null
}

export interface DocsTextProps {
  text: string
  links?: Record<string, string>
}

export interface DocsBlocksProps {
  blocks: DocsBlock[]
  links?: Record<string, string>
}

export interface DocsViewProps {
  view: DocsView
}

export interface DocsResourcePageProps {
  resource: DashboardDocsResource
  face: DocsFace
}

export interface DocsHeadingProps {
  id: string
  children: ReactNode
  minor?: boolean
}

export interface DocsPagerProps {
  path: string
}

export interface DocsKeyed<Item> {
  key: string
  item: Item
}

export interface DocsTableView {
  label: string
  head: string[]
  rows: string[][]
  links?: string[]
  groups?: ResponsiveTableGroup[]
}

export interface DocsPageViewProps {
  page: DocsPage
  start?: boolean
}

export interface DocsTopicPageProps {
  slug: string
}

export interface DocsGuidesListProps {
  group: DocsHeadGroup
}
