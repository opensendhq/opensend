import {
  DMARC_CHECK_STATES,
  DMARC_DISPOSITIONS,
  DMARC_ROW_KINDS,
  DMARC_STRICT_DISPOSITIONS,
  DMARC_TEST_MODE,
  DMARC_WHOLE_PERCENT,
} from '@/constants/dmarc-report'
import {
  SITE_TOOL_DMARC_ADVICE,
  SITE_TOOL_DMARC_MAX_DOMAINS,
  SITE_TOOL_DMARC_STRICT,
} from '@/constants/site-tool-dmarc-report-viewer'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { sharesDmarcDomain } from '@/lib/dmarc-report'
import { dmarcDays, dmarcList, dmarcMessages, dmarcNumber, dmarcReasonText } from '@/lib/dmarc-text'
import type {
  DmarcCheck,
  DmarcDomainView,
  DmarcPolicy,
  DmarcRow,
  DmarcView,
} from '@/types/interfaces/dmarc-report'
import type { SiteToolFinding } from '@/types/interfaces/site-tools'
import { m } from '@repo/messages/paraglide/messages'

const messagesIn = (rows: DmarcRow[]): string =>
  dmarcMessages(rows.reduce((sum, { count }) => sum + count, 0))

const addressesIn = (rows: DmarcRow[]): string => dmarcList(rows.map(({ address }) => address))

const otherDomainsIn = (rows: DmarcRow[]): string =>
  dmarcList(
    rows.flatMap(({ dkim, spf }) =>
      [spf, dkim].flatMap(({ state, domain }) =>
        state === DMARC_CHECK_STATES.OTHER_DOMAIN ? [domain] : [],
      ),
    ),
  )

const neitherFinding = (rows: DmarcRow[], held: boolean): SiteToolFinding => {
  const addresses = addressesIn(rows)
  return {
    id: 'neither',
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: m['site.tools.dmarcReportViewer.findings.neitherTitle']({ messages: messagesIn(rows) }),
    line: held
      ? m['site.tools.dmarcReportViewer.findings.neitherHeld']({ addresses })
      : m['site.tools.dmarcReportViewer.findings.neitherOpen']({ addresses }),
  }
}

const unalignedFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'unaligned',
  kind: SITE_TOOL_FINDING_KINDS.BAD,
  title: m['site.tools.dmarcReportViewer.findings.unalignedTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.unalignedLine']({
    domains: otherDomainsIn(rows),
    from: dmarcList(rows.map(({ from }) => from)),
  }),
})

const strictFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'strict',
  kind: SITE_TOOL_FINDING_KINDS.BAD,
  title: m['site.tools.dmarcReportViewer.findings.strictTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.strictLine']({
    domains: otherDomainsIn(rows),
    from: dmarcList(rows.map(({ from }) => from)),
  }),
})

const changedFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'changed',
  kind: SITE_TOOL_FINDING_KINDS.WARN,
  title: m['site.tools.dmarcReportViewer.findings.brokenTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.brokenLine']({ addresses: addressesIn(rows) }),
})

const spfOnlyFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'spf-only',
  kind: SITE_TOOL_FINDING_KINDS.WARN,
  title: m['site.tools.dmarcReportViewer.findings.spfOnlyTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.spfOnlyLine']({ addresses: addressesIn(rows) }),
})

const forwardedFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'forwarded',
  kind: SITE_TOOL_FINDING_KINDS.INFO,
  title: m['site.tools.dmarcReportViewer.findings.forwardedTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.forwardedLine']({ addresses: addressesIn(rows) }),
})

const returnPathFinding = (rows: DmarcRow[]): SiteToolFinding => ({
  id: 'return-path',
  kind: SITE_TOOL_FINDING_KINDS.INFO,
  title: m['site.tools.dmarcReportViewer.findings.returnPathTitle']({ messages: messagesIn(rows) }),
  line: m['site.tools.dmarcReportViewer.findings.returnPathLine']({
    domains: otherDomainsIn(rows),
  }),
})

const overrideFinding = (rows: DmarcRow[]): SiteToolFinding => {
  const counts = new Map<string, number>()
  for (const { record, count } of rows) {
    for (const reason of new Set(record.reasons.map(dmarcReasonText))) {
      counts.set(reason, (counts.get(reason) ?? 0) + count)
    }
  }
  const reasons = [...counts].map(([reason, count]) =>
    m['site.tools.dmarcReportViewer.findings.overrideReason']({
      reason,
      count: dmarcNumber(count),
    }),
  )
  return {
    id: 'override',
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: m['site.tools.dmarcReportViewer.findings.overrideTitle']({ messages: messagesIn(rows) }),
    line: m['site.tools.dmarcReportViewer.findings.overrideLine']({ reasons: dmarcList(reasons) }),
  }
}

const isHeld = (policy: string): boolean => DMARC_STRICT_DISPOSITIONS.has(policy)

const asksForMore = ({ policy, subdomains, missing }: DmarcPolicy): boolean =>
  isHeld(policy) || isHeld(subdomains) || isHeld(missing)

const isRelated = ({ state, domain }: DmarcCheck, from: string): boolean =>
  state === DMARC_CHECK_STATES.OTHER_DOMAIN && sharesDmarcDomain(domain, from)

const strictRowTest = (domains: DmarcDomainView[]): ((row: DmarcRow) => boolean) => {
  const strict = domains.filter(({ policy }) =>
    [policy.dkimMode, policy.spfMode].includes(SITE_TOOL_DMARC_STRICT),
  )
  return ({ from, dkim, spf }) => {
    const signed = isRelated(dkim, from)
    const listed = isRelated(spf, from)
    return (
      (signed || listed) &&
      strict.some(
        ({ domain, policy }) =>
          sharesDmarcDomain(from, domain) &&
          ((signed && policy.dkimMode === SITE_TOOL_DMARC_STRICT) ||
            (listed && policy.spfMode === SITE_TOOL_DMARC_STRICT)),
      )
    )
  }
}

const domainFindings = (view: DmarcDomainView): SiteToolFinding[] => {
  const { domain, policy, changed } = view
  const advice = SITE_TOOL_DMARC_ADVICE[view.advice]
  const facts = {
    domain,
    messages: dmarcMessages(view.messages),
    failing: dmarcMessages(view.failing),
    count: dmarcNumber(view.failing),
    days: dmarcDays(view.days),
  }
  const findings: SiteToolFinding[] = [
    { id: `advice-${domain}`, kind: advice.kind, title: advice.title(facts), line: advice.line(facts) },
  ]
  if (policy.testing === DMARC_TEST_MODE && asksForMore(policy)) {
    findings.push({
      id: `testing-${domain}`,
      kind: SITE_TOOL_FINDING_KINDS.WARN,
      title: m['site.tools.dmarcReportViewer.findings.testingTitle']({ domain }),
      line: m['site.tools.dmarcReportViewer.findings.testingLine'](),
    })
  }
  if (
    isHeld(policy.policy) &&
    policy.subdomains === DMARC_DISPOSITIONS.NONE &&
    !isHeld(policy.missing)
  ) {
    findings.push({
      id: `subdomains-${domain}`,
      kind: SITE_TOOL_FINDING_KINDS.WARN,
      title: m['site.tools.dmarcReportViewer.findings.subdomainsTitle']({ domain }),
      line: m['site.tools.dmarcReportViewer.findings.subdomainsLine']({ policy: policy.policy }),
    })
  }
  if (policy.percent && policy.percent !== DMARC_WHOLE_PERCENT && asksForMore(policy)) {
    findings.push({
      id: `percent-${domain}`,
      kind: SITE_TOOL_FINDING_KINDS.WARN,
      title: m['site.tools.dmarcReportViewer.findings.percentTitle']({ value: policy.percent }),
      line: m['site.tools.dmarcReportViewer.findings.percentLine']({ value: policy.percent }),
    })
  }
  if (changed) {
    findings.push({
      id: `changed-${domain}`,
      kind: SITE_TOOL_FINDING_KINDS.INFO,
      title: m['site.tools.dmarcReportViewer.findings.changedTitle']({ domain }),
      line: m['site.tools.dmarcReportViewer.findings.changedLine']({ policy: policy.policy }),
    })
  }
  return findings
}

const noteFindings = ({ reports }: DmarcView): SiteToolFinding[] => {
  const notes = [...new Set(reports.flatMap((report) => report.notes))]
  return notes.length > 0
    ? [
        {
          id: 'notes',
          kind: SITE_TOOL_FINDING_KINDS.WARN,
          title: m['site.tools.dmarcReportViewer.findings.noteTitle'](),
          line: dmarcList(notes),
        },
      ]
    : []
}

const repeatedFindings = ({ repeated }: DmarcView): SiteToolFinding[] =>
  repeated > 0
    ? [
        {
          id: 'repeated',
          kind: SITE_TOOL_FINDING_KINDS.INFO,
          title:
            repeated === 1
              ? m['site.tools.dmarcReportViewer.findings.repeatedOne']()
              : m['site.tools.dmarcReportViewer.findings.repeatedMany']({
                  count: dmarcNumber(repeated),
                }),
          line: m['site.tools.dmarcReportViewer.findings.repeatedLine'](),
        },
      ]
    : []

export const dmarcFindings = (view: DmarcView): SiteToolFinding[] => {
  const counted = view.rows.filter(({ count }) => count > 0)
  const overridden = counted.filter(({ record }) => record.reasons.length > 0)
  const neither = counted.filter(({ kind }) => kind === DMARC_ROW_KINDS.NEITHER)
  const changed = counted.filter(({ kind }) => kind === DMARC_ROW_KINDS.CHANGED)
  const unaligned = counted.filter(({ kind }) => kind === DMARC_ROW_KINDS.UNALIGNED)
  const isStrict = strictRowTest(view.domains)
  const strict = unaligned.filter(isStrict)
  const foreign = unaligned.filter((row) => !isStrict(row))
  const spfOnly = counted.filter(({ kind }) => kind === DMARC_ROW_KINDS.SPF_ONLY)
  const dkimOnly = counted.filter(({ kind }) => kind === DMARC_ROW_KINDS.DKIM_ONLY)
  const returnPath = dkimOnly.filter(({ spf }) => spf.state === DMARC_CHECK_STATES.OTHER_DOMAIN)
  const forwarded = dkimOnly.filter(({ spf }) => spf.state !== DMARC_CHECK_STATES.OTHER_DOMAIN)
  const held = view.domains.every(({ policy }) => isHeld(policy.policy))
  return [
    ...view.domains.slice(0, SITE_TOOL_DMARC_MAX_DOMAINS).flatMap(domainFindings),
    ...(neither.length > 0 ? [neitherFinding(neither, held)] : []),
    ...(foreign.length > 0 ? [unalignedFinding(foreign)] : []),
    ...(strict.length > 0 ? [strictFinding(strict)] : []),
    ...(changed.length > 0 ? [changedFinding(changed)] : []),
    ...(spfOnly.length > 0 ? [spfOnlyFinding(spfOnly)] : []),
    ...(forwarded.length > 0 ? [forwardedFinding(forwarded)] : []),
    ...(returnPath.length > 0 ? [returnPathFinding(returnPath)] : []),
    ...(overridden.length > 0 ? [overrideFinding(overridden)] : []),
    ...noteFindings(view),
    ...repeatedFindings(view),
  ]
}
