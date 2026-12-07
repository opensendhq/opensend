import type {
  DocsBlock,
  DocsFace,
  DocsFieldPlace,
  DocsScene,
  DocsSceneMark,
  DocsSearchKind,
  DocsTab,
  DocsTesterAuth,
  DocsView,
} from '@/types/types/docs'
import type { Icon } from '@phosphor-icons/react'
import type {
  DashboardDocsField,
  DashboardDocsMethod,
  DashboardDocsMethodSummary,
  DashboardDocsResource,
} from '@repo/api/types/interfaces/dashboard-docs'
import type { CodeSample } from '@repo/ui/types/interfaces/code-samples'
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
}

export interface DocsScenes {
  DOMAINS: 'domains'
  DOMAIN_ADD: 'domain-add'
  DOMAIN_PENDING: 'domain-pending'
  DOMAIN_VERIFIED: 'domain-verified'
}

export interface DocsSceneMarks {
  ADD_DOMAIN: 'add-domain'
  CREATE_SUBMIT: 'create-submit'
  DNS_RECORDS: 'dns-records'
  CHECK_DOMAIN: 'check-domain'
}

export interface DocsWalkthroughStep {
  id: string
  title: string
  text: string
  scene: DocsScene
  mark: DocsSceneMark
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

export interface DocsSceneDomainProps extends DocsSceneFocus {
  verified: boolean
}

export interface DocsSection {
  id: string
  title: string
  blocks: DocsBlock[]
}

export interface DocsPage {
  slug: string
  title: string
  lede: string
  sections: DocsSection[]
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
}

export interface DocsNavItem {
  to: string
  label: string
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
  markdown: (origin: string) => string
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
  onNavigate?: () => void
}

export interface DocsNavBranchProps {
  item: DocsNavItem
  path: string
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
  markdown: (origin: string) => string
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
  methods: DashboardDocsMethod[]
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
