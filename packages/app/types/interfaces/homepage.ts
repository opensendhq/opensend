import type { StatusState } from '@repo/ui/types/interfaces/status'
import type {
  HomepageConsoleView,
  HomepageDeliveryState,
  HomepageDoor,
  HomepageIcon,
  HomepageBroadcastStage,
  HomepageLinkNote,
  HomepageSectionId,
  HomepageSiteGroupKind,
} from '@/types/types/homepage'
import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import type { DesignSystemMetricsTotals } from '@/types/interfaces/design-system-metrics'
import type { DashboardAutomationStatus } from '@repo/api/types/types/dashboard-automations'
import type { ApiReferenceSection } from '@repo/ui/types/interfaces/api-reference'
import type { DesignSystemApiLanguage } from '@/types/types/design-system-api'
import type { HomepageSendKindEntry } from '@/types/interfaces/homepage-send'
import type { StackRow, StackSeries } from '@repo/ui/types/types/analytics'
import type { NavPanelNudge, RevealTag } from '@repo/ui/types/types/ui'
import type { ButtonProps } from '@repo/ui/types/interfaces/ui'
import type { TimelineTone } from '@repo/ui/types/types/shell'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { ComponentProps, ReactNode } from 'react'
import type { Icon } from '@phosphor-icons/react'

export interface HomepageConsoleViews {
  METRICS: 'metrics'
  EMAILS: 'emails'
  INBOXES: 'inboxes'
  TEMPLATES: 'templates'
  AUTOMATIONS: 'automations'
  DOMAINS: 'domains'
}

export interface HomepageDoors {
  CODE: 'code'
  TERMINAL: 'terminal'
  AGENT: 'agent'
  REST: 'rest'
}

export interface HomepageSiteGroupKinds {
  ROWS: 'rows'
  NAMES: 'names'
  CARDS: 'cards'
}

export interface HomepageLinkNotes {
  SOON: 'soon'
  NEW: 'new'
  DEFAULT: 'default'
}

export interface HomepageLinkBadgeProps {
  note?: HomepageLinkNote
  className?: string
}

export interface HomepageDeliveryStates {
  WAITING: 'waiting'
  QUEUED: 'queued'
  DELIVERED: 'delivered'
  SCHEDULED: 'scheduled'
}

export interface HomepageDoorEntry {
  id: HomepageDoor
  language: DesignSystemApiLanguage
  email: string
  caption: () => string
}

export interface HomepageMarkProps {
  className?: string
}

export interface HomepageMarkTickerProps {
  marks: string[]
  tileClassName: string
}

export interface HomepageDeliveryRun {
  run: string
  state: HomepageDeliveryState
}

export interface HomepageSiteLink {
  id: string
  name?: () => string
  title: () => string
  lede: () => string
  menuLine?: () => string
  icon?: HomepageIcon
  mark?: string
  to?: string
  href?: string
  sameTab?: boolean
  note?: HomepageLinkNote
  stars?: boolean
  status?: boolean
  parent?: HomepageSiteLink
}

export interface HomepageSiteGroup {
  id: string
  title?: () => string
  kind?: HomepageSiteGroupKind
  className?: string
  listClassName?: string
  links: HomepageSiteLink[]
}

export interface HomepageSiteMenu {
  id: string
  label: () => string
  overview?: HomepageSiteLink
  lede?: () => string
  nudge: NavPanelNudge
  panelClassName: string
  apart?: boolean
  groups: HomepageSiteGroup[]
  cards: HomepageSiteLink[]
  strip?: HomepageSiteGroup
  under?: HomepageSiteLink[]
}

export interface HomepageSitePage {
  link: HomepageSiteLink
  menu?: HomepageSiteMenu
  parent?: HomepageSiteLink
}

export interface HomepageSiteLinkProps
  extends Omit<ComponentProps<'a'>, 'href' | 'children' | 'className'> {
  link: HomepageSiteLink
  tone?: FeatureTone
  className?: string
  children: ReactNode
}

export interface HomepageNavPanelProps {
  menu: HomepageSiteMenu
}

export interface HomepageNavGroupProps {
  group: HomepageSiteGroup
}

export interface HomepageLinkMarkProps {
  link: HomepageSiteLink
  className?: string
}

export interface HomepageNavCardProps {
  card: HomepageSiteLink
  tall?: boolean
}

export interface HomepageFrameProps {
  children: ReactNode
}

export interface HomepageDoorSample {
  code: string
  language: ApiReferenceSection['language']
}

export interface HomepageDeliveryMark {
  tone: TimelineTone
  label: () => string
}

export interface HomepageGithubButtonProps {
  size?: ButtonProps['size']
  variant?: ButtonProps['variant']
  compact?: boolean
  stars?: boolean
  className?: string
}

export interface HomepageRepository {
  stargazers_count: number
}

export interface HomepageKeptStars {
  count: number
  at: number
}

export interface HomepageHealth {
  status?: string
}

export interface HomepageStarsProps {
  className?: string
}

export interface HomepageFooterMenu {
  id: string
  label: () => string
  links: HomepageSiteLink[]
  names?: boolean
}

export interface HomepageFooterGroupProps {
  menu: HomepageFooterMenu
  wide?: boolean
}

export interface HomepageStatusProps {
  plain?: boolean
}

export interface HomepageSocialLink {
  id: string
  label: () => string
  href: string
  icon: HomepageIcon
}

export interface HomepageSocialLinksProps {
  className?: string
}

export interface HomepageHomeLinkProps {
  className?: string
}

export interface HomepageAgentStep {
  id: string
  tool: string
  detail: () => string
}

export interface HomepageChart {
  series: StackSeries[]
  rows: StackRow[]
  totals: DesignSystemMetricsTotals
}

export interface HomepageEmailRow {
  id: string
  to: string
  subject: string
  tone: TimelineTone
  status: () => string
  sent: () => string
}

export interface HomepageRecordRow {
  id: string
  type: string
  name: string
  value: string
  tone: TimelineTone
  status: () => string
}

export interface HomepageAutomationSample {
  id: DashboardAutomationStarterId
  status: DashboardAutomationStatus
  trigger: () => string
  active: number
  entered: number
  sent: number
  lastRun: () => string
}

export interface HomepageConsolePreviewProps {
  view: HomepageConsoleView
  frameless?: boolean
}

export interface HomepageSectionIds {
  SEND: 'send'
  INBOXES: 'inboxes'
  CONSOLE: 'console'
  AI: 'ai'
  AGENTS: 'agents'
  DEVELOPERS: 'developers'
  FEATURES: 'features'
  TEMPLATES: 'templates'
  SELF_HOST: 'self-host'
  PRICING: 'pricing'
  OPEN_SOURCE: 'open-source'
  QUESTIONS: 'questions'
}

export interface HomepageSectionProps {
  id?: HomepageSectionId
  anchor?: string
  tone?: FeatureTone
  className?: string
  children: ReactNode
}

export interface HomepageHeroSectionProps {
  tone?: FeatureTone
  children: ReactNode
}

export interface HomepageSectionMark {
  tone: FeatureTone
  icon: Icon
  name: () => string
}

export interface HomepageIntroProps {
  section: HomepageSectionId
  lead: string
  rest?: string
  as?: RevealTag
  tilted?: boolean
  className?: string
  children?: ReactNode
}

export interface HomepageFactsProps {
  facts: HomepageFact[]
  className?: string
}

export interface HomepageStep {
  id: string
  icon: Icon
  title: () => string
  line: () => string
}

export interface HomepageHeadingProps {
  lead: string
  rest?: string
  as?: RevealTag
  className?: string
}

export interface HomepageQuestionsProps {
  lead?: string
  rest?: string
  items?: FaqEntry[]
}

export interface HomepageFact {
  id: string
  icon: Icon
  title: () => string
  line: () => string
}

export interface HomepagePanelProps {
  className?: string
  contentClassName?: string
  still?: boolean
  children: ReactNode
}

export interface HomepageSendCodeProps {
  sample: HomepageDoorSample
  lines: number
  playing: boolean
  caption: ReactNode
  onTyped: () => void
}

export interface HomepageSendDeliveryProps {
  door: HomepageDoorEntry
  sent: boolean
  kind?: HomepageSendKindEntry
}

export interface HomepageBroadcastStages {
  SCHEDULED: 'scheduled'
  SENDING: 'sending'
  SENT: 'sent'
}

export interface HomepageBroadcastLook {
  tone: TimelineTone
  label: () => string
}

export interface HomepageBroadcastRun {
  stage: HomepageBroadcastStage
  delivered: number
  batches: number
}

export interface HomepageBroadcastCardProps {
  run: HomepageBroadcastRun
}

export interface HomepageBroadcastCopiesProps {
  run: HomepageBroadcastRun
}

export interface HomepageContact {
  id: string
  name: string
  email: string
}

export interface HomepageHostingHost {
  id: string
  name: string
}

export interface HomepageHostChipsProps {
  className?: string
}

export interface HomepageSendingChipsProps {
  className?: string
}

export interface HomepageHostingWay {
  id: string
  icon: HomepageIcon
  title: () => string
  line: () => string
  to: string
}

export interface HomepageStackPart {
  id: string
  name: () => string
  mark?: string
  icon?: HomepageIcon
}

export interface HomepageOwnedPart extends HomepageStackPart {
  note: () => string
}

export interface HomepageStartStep {
  id: string
  icon: HomepageIcon
  title: () => string
  line: () => string
}

export interface HomepageStackMarkProps {
  part: HomepageStackPart
  className?: string
}

export interface HomepageHostingCardProps {
  label: string
  children: ReactNode
  footer?: ReactNode
}

export interface HomepageStatusNote {
  word: () => string
  line: () => string
}

export interface HomepageStatusState extends StatusState {
  note?: HomepageStatusNote
}
