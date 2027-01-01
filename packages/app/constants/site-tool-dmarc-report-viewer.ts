import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { DMARC_EXAMPLE_NEW, DMARC_EXAMPLE_OLD } from '@/constants/dmarc-report-examples'
import { DMARC_MAX_FILES, DMARC_MAX_MEGABYTES } from '@/constants/dmarc-report'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { SITE_TOOL_FINDING_KINDS, SITE_TOOL_IDS } from '@/constants/site-tools'
import { siteToolDocsCell, siteToolFeatureCells } from '@/lib/site-tool-cells'
import { siteToolPostCells } from '@/lib/site-tool-posts'
import type {
  SiteToolDmarcAdvice,
  SiteToolDmarcCsvColumns,
  SiteToolDmarcExample,
  SiteToolDmarcExampleIds,
  SiteToolDmarcFilters,
} from '@/types/interfaces/site-tool-dmarc-report-viewer'
import type { SiteToolCopy } from '@/types/interfaces/site-tools'
import type {
  DmarcAdviceId,
  DmarcCheckState,
  DmarcDisposition,
  DmarcFileError,
  DmarcForm,
} from '@/types/types/dmarc-report'
import type { SiteToolDmarcFilter } from '@/types/types/site-tool-dmarc-report-viewer'
import { BookOpenText, EnvelopeSimple, FileArrowDown, ListChecks } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { BadgeProps } from '@repo/ui/types/interfaces/ui'
import type { FilterSelectItem } from '@repo/ui/types/types/ui'

export const SITE_TOOL_DMARC_REPORT_VIEWER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.DMARC_REPORT_VIEWER,
  lead: () => m['site.tools.dmarcReportViewer.lead'](),
  rest: () => m['site.tools.dmarcReportViewer.rest'](),
  stepsLead: () => m['site.tools.dmarcReportViewer.stepsLead'](),
  stepsRest: () => m['site.tools.dmarcReportViewer.stepsRest'](),
  steps: [
    {
      id: 'find',
      icon: EnvelopeSimple,
      title: () => m['site.tools.dmarcReportViewer.stepFindTitle'](),
      line: () => m['site.tools.dmarcReportViewer.stepFindLine'](),
    },
    {
      id: 'drop',
      icon: FileArrowDown,
      title: () => m['site.tools.dmarcReportViewer.stepDropTitle'](),
      line: () => m['site.tools.dmarcReportViewer.stepDropLine'](),
    },
    {
      id: 'fix',
      icon: ListChecks,
      title: () => m['site.tools.dmarcReportViewer.stepFixTitle'](),
      line: () => m['site.tools.dmarcReportViewer.stepFixLine'](),
    },
  ],
  questions: () => [
    {
      q: m['site.tools.dmarcReportViewer.questions.whyQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.whyAnswer'](),
    },
    {
      q: m['site.tools.dmarcReportViewer.questions.unknownQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.unknownAnswer'](),
    },
    {
      q: m['site.tools.dmarcReportViewer.questions.forwardQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.forwardAnswer'](),
    },
    {
      q: m['site.tools.dmarcReportViewer.questions.stricterQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.stricterAnswer'](),
    },
    {
      q: m['site.tools.dmarcReportViewer.questions.newQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.newAnswer'](),
    },
    {
      q: m['site.tools.dmarcReportViewer.questions.trustQuestion'](),
      a: m['site.tools.dmarcReportViewer.questions.trustAnswer'](),
    },
  ],
  more: () => [
    siteToolDocsCell(DOCS_HEADS.DNS, BookOpenText),
    ...siteToolFeatureCells('metrics'),
    ...siteToolPostCells(BLOG_SLUGS.STARTUPS, BLOG_SLUGS.NOT_FOUND),
  ],
}

export const SITE_TOOL_DMARC_ACCEPT: string = '.xml,.gz,.zip,.eml,application/gzip,application/zip'

export const SITE_TOOL_DMARC_FILTERS: SiteToolDmarcFilters = {
  ALL: 'all',
  FAILING: 'failing',
  PASSING: 'passing',
}

export const siteToolDmarcFilterItems = (): FilterSelectItem<SiteToolDmarcFilter>[] => [
  { value: SITE_TOOL_DMARC_FILTERS.ALL, label: m['site.tools.dmarcReportViewer.sources.all']() },
  {
    value: SITE_TOOL_DMARC_FILTERS.FAILING,
    label: m['site.tools.dmarcReportViewer.sources.failing'](),
  },
  {
    value: SITE_TOOL_DMARC_FILTERS.PASSING,
    label: m['site.tools.dmarcReportViewer.sources.passing'](),
  },
]

export const SITE_TOOL_DMARC_EXAMPLE_IDS: SiteToolDmarcExampleIds = {
  OLD: 'old',
  NEW: 'new',
  BOTH: 'both',
}

export const SITE_TOOL_DMARC_EXAMPLES: SiteToolDmarcExample[] = [
  {
    id: SITE_TOOL_DMARC_EXAMPLE_IDS.OLD,
    label: () => m['site.tools.dmarcReportViewer.exampleOld'](),
    texts: [DMARC_EXAMPLE_OLD],
  },
  {
    id: SITE_TOOL_DMARC_EXAMPLE_IDS.NEW,
    label: () => m['site.tools.dmarcReportViewer.exampleNew'](),
    texts: [DMARC_EXAMPLE_NEW],
  },
  {
    id: SITE_TOOL_DMARC_EXAMPLE_IDS.BOTH,
    label: () => m['site.tools.dmarcReportViewer.exampleBoth'](),
    texts: [DMARC_EXAMPLE_OLD, DMARC_EXAMPLE_NEW],
  },
]

export const SITE_TOOL_DMARC_PASTED_ID: string = 'pasted'

export const SITE_TOOL_DMARC_ERROR_LINES: Record<DmarcFileError, (line: number) => string> = {
  empty: () => m['site.tools.dmarcReportViewer.errors.empty'](),
  'too-big': () => m['site.tools.dmarcReportViewer.errors.tooBig']({ size: DMARC_MAX_MEGABYTES }),
  'unpacks-too-big': () =>
    m['site.tools.dmarcReportViewer.errors.unpacksTooBig']({ size: DMARC_MAX_MEGABYTES }),
  'too-many': () => m['site.tools.dmarcReportViewer.errors.tooMany']({ files: DMARC_MAX_FILES }),
  damaged: () => m['site.tools.dmarcReportViewer.errors.damaged'](),
  locked: () => m['site.tools.dmarcReportViewer.errors.locked'](),
  'zip-kind': () => m['site.tools.dmarcReportViewer.errors.zipKind'](),
  'zip-without': () => m['site.tools.dmarcReportViewer.errors.zipWithout'](),
  'email-without': () => m['site.tools.dmarcReportViewer.errors.emailWithout'](),
  'not-a-report': () => m['site.tools.dmarcReportViewer.errors.notAReport'](),
  'other-xml': () => m['site.tools.dmarcReportViewer.errors.otherXml'](),
  'failure-report': () => m['site.tools.dmarcReportViewer.errors.failureReport'](),
  'tls-report': () => m['site.tools.dmarcReportViewer.errors.tlsReport'](),
  'cut-off': (line) => m['site.tools.dmarcReportViewer.errors.cutOff']({ line }),
  broken: (line) => m['site.tools.dmarcReportViewer.errors.broken']({ line }),
  entities: () => m['site.tools.dmarcReportViewer.errors.entities'](),
  unreadable: () => m['site.tools.dmarcReportViewer.errors.unreadable'](),
}

export const SITE_TOOL_DMARC_LIST_MOST: number = 3

export const SITE_TOOL_DMARC_SHARE_STEPS: number = 1000

export const SITE_TOOL_DMARC_LEAST_SHARE: string = '0.1%'

export const SITE_TOOL_DMARC_DAY_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
}

export const SITE_TOOL_DMARC_POLICY_LABELS: ReadonlyMap<string, () => string> = new Map([
  ['none', () => m['site.tools.dmarcReportViewer.values.policyNone']()],
  ['quarantine', () => m['site.tools.dmarcReportViewer.values.policyQuarantine']()],
  ['reject', () => m['site.tools.dmarcReportViewer.values.policyReject']()],
])

export const SITE_TOOL_DMARC_STRICT: string = 's'

export const SITE_TOOL_DMARC_DISCOVERIES: ReadonlyMap<string, () => string> = new Map([
  ['treewalk', () => m['site.tools.dmarcReportViewer.values.treewalk']()],
  ['psl', () => m['site.tools.dmarcReportViewer.values.psl']()],
])

export const SITE_TOOL_DMARC_REASONS: ReadonlyMap<string, () => string> = new Map([
  ['forwarded', () => m['site.tools.dmarcReportViewer.reasons.forwarded']()],
  ['local_policy', () => m['site.tools.dmarcReportViewer.reasons.localPolicy']()],
  ['mailing_list', () => m['site.tools.dmarcReportViewer.reasons.mailingList']()],
  ['other', () => m['site.tools.dmarcReportViewer.reasons.other']()],
  ['sampled_out', () => m['site.tools.dmarcReportViewer.reasons.sampledOut']()],
  ['trusted_forwarder', () => m['site.tools.dmarcReportViewer.reasons.trustedForwarder']()],
  ['policy_test_mode', () => m['site.tools.dmarcReportViewer.reasons.testMode']()],
])

export const SITE_TOOL_DMARC_RESULTS: ReadonlyMap<string, () => string> = new Map([
  ['pass', () => m['site.tools.dmarcReportViewer.results.pass']()],
  ['fail', () => m['site.tools.dmarcReportViewer.results.fail']()],
  ['softfail', () => m['site.tools.dmarcReportViewer.results.softfail']()],
  ['neutral', () => m['site.tools.dmarcReportViewer.results.neutral']()],
  ['none', () => m['site.tools.dmarcReportViewer.results.none']()],
  ['policy', () => m['site.tools.dmarcReportViewer.results.policy']()],
  ['temperror', () => m['site.tools.dmarcReportViewer.results.temperror']()],
  ['unknown', () => m['site.tools.dmarcReportViewer.results.temperror']()],
  ['permerror', () => m['site.tools.dmarcReportViewer.results.permerror']()],
  ['error', () => m['site.tools.dmarcReportViewer.results.permerror']()],
])

export const SITE_TOOL_DMARC_DISPOSITIONS: Record<DmarcDisposition, () => string> = {
  none: () => m['site.tools.dmarcReportViewer.results.noAction'](),
  quarantine: () => m['site.tools.dmarcReportViewer.results.quarantined'](),
  reject: () => m['site.tools.dmarcReportViewer.results.rejected'](),
}

export const SITE_TOOL_DMARC_DISPOSITION_BADGES: Record<DmarcDisposition, BadgeProps['variant']> = {
  none: 'neutral',
  quarantine: 'warning',
  reject: 'danger',
}

export const SITE_TOOL_DMARC_CHECK_BADGES: Record<DmarcCheckState, BadgeProps['variant']> = {
  aligned: 'success',
  'other-domain': 'warning',
  failed: 'danger',
  absent: 'neutral',
}

export const SITE_TOOL_DMARC_FORM_NAMES: Record<DmarcForm, () => string> = {
  rfc7489: () => m['site.tools.dmarcReportViewer.values.formOld'](),
  rfc9990: () => m['site.tools.dmarcReportViewer.values.formNew'](),
}

export const SITE_TOOL_DMARC_ADVICE: Record<DmarcAdviceId, SiteToolDmarcAdvice> = {
  unread: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.unreadTitle'](facts),
    line: () => m['site.tools.dmarcReportViewer.findings.unreadLine'](),
  },
  'none-clean': {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.noneCleanTitle'](facts),
    line: (facts) => m['site.tools.dmarcReportViewer.findings.noneCleanLine'](facts),
  },
  'none-failing': {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.noneFailingTitle'](facts),
    line: (facts) => m['site.tools.dmarcReportViewer.findings.noneFailingLine'](facts),
  },
  'quarantine-clean': {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.quarantineCleanTitle'](facts),
    line: () => m['site.tools.dmarcReportViewer.findings.quarantineCleanLine'](),
  },
  'quarantine-failing': {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.quarantineFailingTitle'](facts),
    line: () => m['site.tools.dmarcReportViewer.findings.quarantineFailingLine'](),
  },
  'reject-clean': {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.rejectTitle'](facts),
    line: () => m['site.tools.dmarcReportViewer.findings.rejectClean'](),
  },
  'reject-failing': {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: (facts) => m['site.tools.dmarcReportViewer.findings.rejectTitle'](facts),
    line: (facts) => m['site.tools.dmarcReportViewer.findings.rejectFailing'](facts),
  },
}

export const SITE_TOOL_DMARC_MAX_DOMAINS: number = 5

export const SITE_TOOL_DMARC_CSV_COLUMNS: SiteToolDmarcCsvColumns = {
  ADDRESS: 'source_ip',
  MESSAGES: 'count',
  FROM: 'header_from',
  DMARC: 'dmarc',
  DISPOSITION: 'disposition',
  DKIM_ALIGNED: 'dkim_aligned',
  DKIM: 'dkim_results',
  SPF_ALIGNED: 'spf_aligned',
  SPF: 'spf_results',
  ENVELOPE_FROM: 'envelope_from',
  ENVELOPE_TO: 'envelope_to',
  REASONS: 'reasons',
  REPORTERS: 'reported_by',
}

export const SITE_TOOL_DMARC_CSV_NAME: string = 'dmarc-sources.csv'

export const SITE_TOOL_DMARC_GREETING: string = 'helo'

export const SITE_TOOL_DMARC_ADDRESS: RegExp = /^[\da-f.:]{3,45}$/

export const siteToolDmarcHostCommand = (address: string): string => `dig -x ${address} +short`

export const siteToolDmarcOwnerCommand = (address: string): string => `whois ${address}`

export const SITE_TOOL_DMARC_DROP_CLASS: string =
  'rounded-surface flex flex-col items-center gap-1 border border-dashed px-5 py-8 text-center'

export const SITE_TOOL_DMARC_FILES_CLASS: string =
  'bg-card rounded-surface max-h-72 divide-y overflow-y-auto border'

export const SITE_TOOL_DMARC_DETAIL_CLASS: string =
  'text-muted-foreground line-clamp-3 whitespace-normal font-mono text-xs leading-4 [overflow-wrap:anywhere]'

export const SITE_TOOL_DMARC_REASON_CLASS: string =
  'text-muted-foreground line-clamp-3 whitespace-normal text-xs leading-4 [overflow-wrap:anywhere]'

export const SITE_TOOL_DMARC_ADDRESS_CLASS: string =
  'text-foreground min-w-0 whitespace-normal font-mono text-xs leading-4 [overflow-wrap:anywhere]'

export const SITE_TOOL_DMARC_FROM_CLASS: string =
  'line-clamp-3 whitespace-normal leading-5 [overflow-wrap:anywhere]'

export const SITE_TOOL_DMARC_TABLE_WIDTH: string = 'min-w-[1080px]'

export const SITE_TOOL_DMARC_REPORTS_WIDTH: string = 'min-w-[860px]'
