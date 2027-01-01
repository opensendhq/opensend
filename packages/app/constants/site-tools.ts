import type { HomepageFact, HomepageSiteLink } from '@/types/interfaces/homepage'
import type { SiteTool, SiteToolFindingKinds, SiteToolIds } from '@/types/interfaces/site-tools'
import type { SiteToolFindingKind, SiteToolId } from '@/types/types/site-tools'
import {
  ArrowUUpLeft,
  Browser,
  Calculator,
  CheckCircle,
  EnvelopeOpen,
  FileHtml,
  FileMagnifyingGlass,
  Fingerprint,
  GithubLogo,
  Info,
  Key,
  Signpost,
  UserCircleDashed,
  Warning,
  Wrench,
  XCircle,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const SITE_TOOL_IDS: SiteToolIds = {
  BOUNCE_DECODER: 'bounce-decoder',
  DNS_RECORD_HELPER: 'dns-record-helper',
  DMARC_REPORT_VIEWER: 'dmarc-report-viewer',
  DKIM_KEY_GENERATOR: 'dkim-key-generator',
  HTML_EMAIL_CHECKER: 'html-email-checker',
  EML_VIEWER: 'eml-viewer',
  WEBHOOK_SIGNATURE_CHECKER: 'webhook-signature-checker',
  SES_COST_CALCULATOR: 'amazon-ses-cost-calculator',
}

export const SITE_TOOL_PROVIDER_PARAM: string = 'provider'

export const SITE_TOOLS: SiteTool[] = [
  {
    id: SITE_TOOL_IDS.BOUNCE_DECODER,
    icon: ArrowUUpLeft,
    tone: FEATURE_TONES.AMBER,
    title: () => m['site.tools.bounceDecoder.title'](),
    lede: () => m['site.tools.bounceDecoder.lede'](),
    searchTitle: () => m['site.tools.bounceDecoder.searchTitle'](),
    description: () => m['site.tools.bounceDecoder.description'](),
  },
  {
    id: SITE_TOOL_IDS.DNS_RECORD_HELPER,
    icon: Signpost,
    tone: FEATURE_TONES.BLUE,
    title: () => m['site.tools.dnsRecordHelper.title'](),
    lede: () => m['site.tools.dnsRecordHelper.lede'](),
    searchTitle: () => m['site.tools.dnsRecordHelper.searchTitle'](),
    description: () => m['site.tools.dnsRecordHelper.description'](),
  },
  {
    id: SITE_TOOL_IDS.DMARC_REPORT_VIEWER,
    icon: FileMagnifyingGlass,
    tone: FEATURE_TONES.GREEN,
    title: () => m['site.tools.dmarcReportViewer.title'](),
    lede: () => m['site.tools.dmarcReportViewer.lede'](),
    searchTitle: () => m['site.tools.dmarcReportViewer.searchTitle'](),
    description: () => m['site.tools.dmarcReportViewer.description'](),
  },
  {
    id: SITE_TOOL_IDS.DKIM_KEY_GENERATOR,
    icon: Key,
    tone: FEATURE_TONES.VIOLET,
    title: () => m['site.tools.dkimKeyGenerator.title'](),
    lede: () => m['site.tools.dkimKeyGenerator.lede'](),
    searchTitle: () => m['site.tools.dkimKeyGenerator.searchTitle'](),
    description: () => m['site.tools.dkimKeyGenerator.description'](),
  },
  {
    id: SITE_TOOL_IDS.HTML_EMAIL_CHECKER,
    icon: FileHtml,
    tone: FEATURE_TONES.AMBER,
    title: () => m['site.tools.htmlEmailChecker.title'](),
    lede: () => m['site.tools.htmlEmailChecker.lede'](),
    searchTitle: () => m['site.tools.htmlEmailChecker.searchTitle'](),
    description: () => m['site.tools.htmlEmailChecker.description'](),
  },
  {
    id: SITE_TOOL_IDS.EML_VIEWER,
    icon: EnvelopeOpen,
    tone: FEATURE_TONES.BLUE,
    title: () => m['site.tools.emlViewer.title'](),
    lede: () => m['site.tools.emlViewer.lede'](),
    searchTitle: () => m['site.tools.emlViewer.searchTitle'](),
    description: () => m['site.tools.emlViewer.description'](),
  },
  {
    id: SITE_TOOL_IDS.WEBHOOK_SIGNATURE_CHECKER,
    icon: Fingerprint,
    tone: FEATURE_TONES.VIOLET,
    title: () => m['site.tools.webhookSignatureChecker.title'](),
    lede: () => m['site.tools.webhookSignatureChecker.lede'](),
    searchTitle: () => m['site.tools.webhookSignatureChecker.searchTitle'](),
    description: () => m['site.tools.webhookSignatureChecker.description'](),
  },
  {
    id: SITE_TOOL_IDS.SES_COST_CALCULATOR,
    icon: Calculator,
    tone: FEATURE_TONES.GREEN,
    title: () => m['site.tools.sesCostCalculator.title'](),
    lede: () => m['site.tools.sesCostCalculator.lede'](),
    searchTitle: () => m['site.tools.sesCostCalculator.searchTitle'](),
    description: () => m['site.tools.sesCostCalculator.description'](),
  },
]

export const siteToolPath = (id: SiteToolId): string => fillPath(APP_PATHS.TOOL, { tool: id })

export const SITE_TOOLS_HUB: HomepageSiteLink = {
  id: 'tools',
  title: () => m['site.tools.hub.title'](),
  lede: () => m['site.tools.hub.lede'](),
  menuLine: () => m['site.tools.hub.menuLine'](),
  icon: Wrench,
  to: APP_PATHS.TOOLS,
}

export const SITE_TOOL_LINKS: HomepageSiteLink[] = SITE_TOOLS.map((tool) => ({
  id: tool.id,
  title: tool.title,
  lede: tool.lede,
  icon: tool.icon,
  to: siteToolPath(tool.id),
  parent: SITE_TOOLS_HUB,
}))

export const SITE_TOOL_PROMISES: HomepageFact[] = [
  {
    id: 'browser',
    icon: Browser,
    title: () => m['site.tools.promises.browserTitle'](),
    line: () => m['site.tools.promises.browserLine'](),
  },
  {
    id: 'account',
    icon: UserCircleDashed,
    title: () => m['site.tools.promises.accountTitle'](),
    line: () => m['site.tools.promises.accountLine'](),
  },
  {
    id: 'source',
    icon: GithubLogo,
    title: () => m['site.tools.promises.sourceTitle'](),
    line: () => m['site.tools.promises.sourceLine'](),
  },
]

export const SITE_TOOL_FINDING_KINDS: SiteToolFindingKinds = {
  GOOD: 'good',
  WARN: 'warn',
  BAD: 'bad',
  INFO: 'info',
}

export const SITE_TOOL_FINDING_ICONS: Record<SiteToolFindingKind, Icon> = {
  good: CheckCircle,
  warn: Warning,
  bad: XCircle,
  info: Info,
}

export const SITE_TOOL_FINDING_CLASSES: Record<SiteToolFindingKind, string> = {
  good: 'text-success-text',
  warn: 'text-warning-text',
  bad: 'text-danger-text',
  info: 'text-muted-foreground',
}

export const SITE_TOOL_HEAD_CLASS: string = 'pb-8 pt-10 lg:pb-10 lg:pt-14'

export const SITE_TOOL_PROMISES_CLASS: string =
  'text-muted-foreground mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] leading-5'

export const SITE_TOOL_PANES_CLASS: string = 'bg-border grid min-w-0 gap-px lg:grid-cols-2'

export const SITE_TOOL_PANE_CLASS: string =
  'bg-background flex min-w-0 flex-col gap-5 px-6 py-6 sm:px-10 lg:py-8'

export const SITE_TOOL_PANE_HEAD_CLASS: string =
  'flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2'

export const SITE_TOOL_PANE_TITLE_CLASS: string = 'text-foreground text-[15px] font-medium leading-6'

export const SITE_TOOL_FINDING_CLASS: string =
  'grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 py-3.5 first:pt-0 last:pb-0'
