import { DMARC_TEST_MODE, DMARC_WHOLE_PERCENT } from '@/constants/dmarc-report'
import {
  SITE_TOOL_DMARC_DISCOVERIES,
  SITE_TOOL_DMARC_FORM_NAMES,
  SITE_TOOL_DMARC_STRICT,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcDayRange, dmarcList, dmarcNumber, dmarcPolicyText, dmarcShare } from '@/lib/dmarc-text'
import type { DmarcPolicy, DmarcReport, DmarcView } from '@/types/interfaces/dmarc-report'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const shared = (count: number, whole: number): string =>
  count === 0
    ? dmarcNumber(0)
    : m['site.tools.dmarcReportViewer.values.share']({
        share: dmarcShare(count, whole),
        count: dmarcNumber(count),
      })

export const dmarcTotals = (view: DmarcView): PropertyListItem[] => [
  {
    id: 'messages',
    label: m['site.tools.dmarcReportViewer.labels.messages'](),
    value: dmarcNumber(view.messages),
    counted: true,
  },
  {
    id: 'passing',
    label: m['site.tools.dmarcReportViewer.labels.passing'](),
    value: shared(view.passing, view.messages),
    counted: true,
  },
  {
    id: 'quarantined',
    label: m['site.tools.dmarcReportViewer.labels.quarantined'](),
    value: shared(view.quarantined, view.messages),
    counted: true,
  },
  {
    id: 'rejected',
    label: m['site.tools.dmarcReportViewer.labels.rejected'](),
    value: shared(view.rejected, view.messages),
    counted: true,
  },
]

const mode = (value: string): string =>
  value === SITE_TOOL_DMARC_STRICT
    ? m['site.tools.dmarcReportViewer.values.strict']()
    : m['site.tools.dmarcReportViewer.values.relaxed']()

const policyFacts = (policy: DmarcPolicy): PropertyListItem[] => [
  ...(policy.subdomains
    ? [
        {
          id: 'subdomains',
          label: m['site.tools.dmarcReportViewer.labels.subdomains'](),
          value: dmarcPolicyText(policy.subdomains),
        },
      ]
    : []),
  ...(policy.missing
    ? [
        {
          id: 'missing',
          label: m['site.tools.dmarcReportViewer.labels.missing'](),
          value: dmarcPolicyText(policy.missing),
        },
      ]
    : []),
  {
    id: 'alignment',
    label: m['site.tools.dmarcReportViewer.labels.alignment'](),
    value: m['site.tools.dmarcReportViewer.values.alignment']({
      dkim: mode(policy.dkimMode),
      spf: mode(policy.spfMode),
    }),
  },
  ...(policy.percent && policy.percent !== DMARC_WHOLE_PERCENT
    ? [
        {
          id: 'percent',
          label: m['site.tools.dmarcReportViewer.labels.percent'](),
          value: `${policy.percent}%`,
        },
      ]
    : []),
  ...(policy.testing
    ? [
        {
          id: 'testing',
          label: m['site.tools.dmarcReportViewer.labels.testing'](),
          value:
            policy.testing === DMARC_TEST_MODE
              ? m['site.tools.dmarcReportViewer.values.testingOn']()
              : m['site.tools.dmarcReportViewer.values.testingOff'](),
        },
      ]
    : []),
  ...(policy.discovery
    ? [
        {
          id: 'discovery',
          label: m['site.tools.dmarcReportViewer.labels.discovery'](),
          value: SITE_TOOL_DMARC_DISCOVERIES.get(policy.discovery)?.() ?? policy.discovery,
        },
      ]
    : []),
]

const reportFacts = (report: DmarcReport): PropertyListItem[] => [
  {
    id: 'form',
    label: m['site.tools.dmarcReportViewer.labels.form'](),
    value: SITE_TOOL_DMARC_FORM_NAMES[report.form](),
  },
  ...(report.generator
    ? [
        {
          id: 'generator',
          label: m['site.tools.dmarcReportViewer.labels.generator'](),
          value: report.generator,
          whole: true,
        },
      ]
    : []),
  ...(report.email
    ? [
        {
          id: 'contact',
          label: m['site.tools.dmarcReportViewer.labels.contact'](),
          value: report.email,
          copy: report.email,
          whole: true,
        },
      ]
    : []),
  ...(report.reportId
    ? [
        {
          id: 'report-id',
          label: m['site.tools.dmarcReportViewer.labels.reportId'](),
          copy: report.reportId,
          field: true,
        },
      ]
    : []),
]

export const dmarcWho = (view: DmarcView): PropertyListItem[] => {
  const [domain] = view.domains
  return [
    {
      id: 'reporters',
      label:
        view.reports.length === 1
          ? m['site.tools.dmarcReportViewer.labels.reporter']()
          : m['site.tools.dmarcReportViewer.labels.reporters'](),
      value: dmarcList(view.reporters) || m['site.tools.dmarcReportViewer.values.unknown'](),
      whole: true,
    },
    {
      id: 'domains',
      label: m['site.tools.dmarcReportViewer.labels.domain'](),
      value: dmarcList(view.domains.map((entry) => entry.domain)),
      whole: true,
    },
    {
      id: 'days',
      label: m['site.tools.dmarcReportViewer.labels.days'](),
      value: dmarcDayRange(view.begin, view.end),
      whole: true,
    },
    ...(domain && view.domains.length === 1
      ? [
          {
            id: 'policy',
            label: m['site.tools.dmarcReportViewer.labels.policy'](),
            value: dmarcPolicyText(domain.policy.policy),
          },
        ]
      : []),
  ]
}

export const dmarcDetails = ({ domains, reports }: DmarcView): PropertyListItem[] => [
  ...(domains.length === 1 ? domains.flatMap(({ policy }) => policyFacts(policy)) : []),
  ...(reports.length === 1 ? reports.flatMap(reportFacts) : []),
]
