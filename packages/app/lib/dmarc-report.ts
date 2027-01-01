import {
  DMARC_ADVICE_IDS,
  DMARC_CHECK_STATES,
  DMARC_COUNT,
  DMARC_DAY_SECONDS,
  DMARC_DISPOSITIONS,
  DMARC_FILE_ERRORS,
  DMARC_FORMS,
  DMARC_KEY_SEPARATOR,
  DMARC_LAST_DOT,
  DMARC_MAX_DAYS,
  DMARC_MAX_FILES,
  DMARC_MAX_SIGNATURES,
  DMARC_MILLISECONDS_FROM,
  DMARC_MOMENT,
  DMARC_NEW_SPACE,
  DMARC_NO_RESULT,
  DMARC_PASS,
  DMARC_ROOT,
  DMARC_ROW_KINDS,
  DMARC_SPACES,
  DMARC_STRICT_DISPOSITIONS,
  DMARC_TEST_MODE,
  DMARC_TEXT_CUT,
  DMARC_TEXT_MAX,
  DMARC_XML_ERRORS,
} from '@/constants/dmarc-report'
import { XML_ERRORS } from '@/constants/plain-xml'
import { textsInOpened } from '@/lib/dmarc-files'
import { readXml, xmlLineAt } from '@/lib/plain-xml'
import type {
  DmarcBudget,
  DmarcCheck,
  DmarcDomainView,
  DmarcPolicy,
  DmarcReadReports,
  DmarcReason,
  DmarcRecord,
  DmarcReport,
  DmarcRow,
  DmarcSender,
  DmarcSignature,
  DmarcView,
} from '@/types/interfaces/dmarc-report'
import type { XmlElement } from '@/types/interfaces/plain-xml'
import type {
  DmarcAdviceId,
  DmarcFileBytes,
  DmarcRowKind,
} from '@/types/types/dmarc-report'

const clipped = (text: string): string =>
  text.length > DMARC_TEXT_MAX ? `${text.slice(0, DMARC_TEXT_MAX)}${DMARC_TEXT_CUT}` : text

const partsOf = (element: XmlElement | undefined, name: string, space: string): XmlElement[] =>
  element?.children.filter(
    (child) => child.name === name && (child.space === space || DMARC_SPACES.has(child.space)),
  ) ?? []

const partOf = (element: XmlElement | undefined, name: string, space: string) =>
  partsOf(element, name, space)[0]

const textOf = (element: XmlElement | undefined, name: string, space: string): string =>
  clipped(partOf(element, name, space)?.text ?? '')

const wordOf = (element: XmlElement | undefined, name: string, space: string): string =>
  textOf(element, name, space).toLowerCase()

const domainOf = (element: XmlElement | undefined, name: string, space: string): string =>
  wordOf(element, name, space).replace(DMARC_LAST_DOT, '')

const momentOf = (element: XmlElement | undefined, name: string, space: string): number | null => {
  const text = textOf(element, name, space)
  if (!DMARC_MOMENT.test(text)) return null
  const moment = Number(text)
  return moment >= DMARC_MILLISECONDS_FROM ? Math.floor(moment / 1000) : moment
}

const reasonsOf = (evaluated: XmlElement | undefined, space: string): DmarcReason[] =>
  partsOf(evaluated, 'reason', space)
    .slice(0, DMARC_MAX_SIGNATURES)
    .map((reason) => ({
      type: wordOf(reason, 'type', space),
      comment: textOf(reason, 'comment', space),
    }))

const signaturesOf = (results: XmlElement | undefined, space: string): DmarcSignature[] =>
  partsOf(results, 'dkim', space)
    .slice(0, DMARC_MAX_SIGNATURES)
    .map((signature) => ({
      domain: domainOf(signature, 'domain', space),
      selector: textOf(signature, 'selector', space),
      result: wordOf(signature, 'result', space),
      detail: textOf(signature, 'human_result', space),
    }))

const sendersOf = (results: XmlElement | undefined, space: string): DmarcSender[] =>
  partsOf(results, 'spf', space)
    .slice(0, DMARC_MAX_SIGNATURES)
    .map((sender) => ({
      domain: domainOf(sender, 'domain', space),
      scope: wordOf(sender, 'scope', space),
      result: wordOf(sender, 'result', space),
      detail: textOf(sender, 'human_result', space),
    }))

const recordOf = (record: XmlElement, space: string): DmarcRecord => {
  const row = partOf(record, 'row', space)
  const evaluated = partOf(row, 'policy_evaluated', space)
  const identifiers = partOf(record, 'identifiers', space)
  const results = partOf(record, 'auth_results', space)
  const count = textOf(row, 'count', space)
  return {
    address: wordOf(row, 'source_ip', space),
    count: DMARC_COUNT.test(count) ? Number(count) : 0,
    disposition:
      DMARC_STRICT_DISPOSITIONS.get(wordOf(evaluated, 'disposition', space)) ??
      DMARC_DISPOSITIONS.NONE,
    dkimAligned: wordOf(evaluated, 'dkim', space) === DMARC_PASS,
    spfAligned: wordOf(evaluated, 'spf', space) === DMARC_PASS,
    reasons: reasonsOf(evaluated, space),
    from: domainOf(identifiers, 'header_from', space),
    envelopeFrom: domainOf(identifiers, 'envelope_from', space),
    envelopeTo: domainOf(identifiers, 'envelope_to', space),
    signatures: signaturesOf(results, space),
    senders: sendersOf(results, space),
  }
}

const policyOf = (published: XmlElement | undefined, space: string): DmarcPolicy => ({
  domain: domainOf(published, 'domain', space),
  policy: wordOf(published, 'p', space),
  subdomains: wordOf(published, 'sp', space),
  missing: wordOf(published, 'np', space),
  dkimMode: wordOf(published, 'adkim', space),
  spfMode: wordOf(published, 'aspf', space),
  percent: wordOf(published, 'pct', space),
  failure: wordOf(published, 'fo', space),
  testing: wordOf(published, 'testing', space),
  discovery: wordOf(published, 'discovery_method', space),
})

const reportOf = (root: XmlElement): DmarcReport | null => {
  const { space } = root
  const metadata = partOf(root, 'report_metadata', space)
  const published = partOf(root, 'policy_published', space)
  const records = partsOf(root, 'record', space)
  if (!published && records.length === 0) return null
  const range = partOf(metadata, 'date_range', space)
  return {
    form: space === DMARC_NEW_SPACE ? DMARC_FORMS.RFC9990 : DMARC_FORMS.RFC7489,
    reporter: textOf(metadata, 'org_name', space),
    email: textOf(metadata, 'email', space),
    contact: textOf(metadata, 'extra_contact_info', space),
    reportId: textOf(metadata, 'report_id', space),
    begin: momentOf(range, 'begin', space),
    end: momentOf(range, 'end', space),
    notes: partsOf(metadata, 'error', space)
      .map((note) => clipped(note.text))
      .filter(Boolean)
      .slice(0, DMARC_MAX_SIGNATURES),
    generator: textOf(metadata, 'generator', space),
    policy: policyOf(published, space),
    records: records.map((record) => recordOf(record, space)),
  }
}

export const reportsInText = (text: string): DmarcReadReports => {
  const reports: DmarcReport[] = []
  let at = 0
  while (reports.length < DMARC_MAX_FILES) {
    const { root, error, end } = readXml(text, at)
    const done = error === XML_ERRORS.EMPTY || error === XML_ERRORS.NOT_XML
    if (done && reports.length > 0) return { reports, error: null, line: null }
    if (error) return { reports, error: DMARC_XML_ERRORS[error], line: xmlLineAt(text, end) }
    const report = root?.name === DMARC_ROOT ? reportOf(root) : null
    if (!report) return { reports, error: DMARC_FILE_ERRORS.OTHER_XML, line: null }
    reports.push(report)
    at = end
  }
  return { reports, error: DMARC_FILE_ERRORS.TOO_MANY, line: null }
}

export const reportsInFile = async (
  bytes: DmarcFileBytes,
  budget: DmarcBudget,
): Promise<DmarcReadReports> => {
  const { texts, error } = await textsInOpened(bytes, budget)
  const read: DmarcReadReports = { reports: [], error, line: null }
  for (const text of texts) {
    const inside = reportsInText(text)
    for (const report of inside.reports) read.reports.push(report)
    if (inside.error && !read.error) {
      read.error = inside.error
      read.line = inside.line
    }
  }
  return read
}

export const sharesDmarcDomain = (left: string, right: string): boolean =>
  left === right || left.endsWith(`.${right}`) || right.endsWith(`.${left}`)

const passed = ({ result }: DmarcSignature | DmarcSender): boolean => result === DMARC_PASS

const checkOf = (
  aligned: boolean,
  entries: (DmarcSignature | DmarcSender)[],
  from: string,
): DmarcCheck => {
  const passing = entries.filter(passed)
  const related = passing.find(({ domain }) => sharesDmarcDomain(domain, from))
  const shown = related ?? passing[0] ?? entries[0]
  const state = aligned
    ? DMARC_CHECK_STATES.ALIGNED
    : passing.length > 0
      ? DMARC_CHECK_STATES.OTHER_DOMAIN
      : entries.some(({ result }) => result && result !== DMARC_NO_RESULT)
        ? DMARC_CHECK_STATES.FAILED
        : DMARC_CHECK_STATES.ABSENT
  return {
    state,
    domain: shown?.domain ?? '',
    detail: shown ? ('selector' in shown ? shown.selector : shown.scope) : '',
    result: shown?.result ?? '',
    others: Math.max(0, entries.length - 1),
  }
}

const broke = ({ result }: DmarcSignature): boolean =>
  result !== '' && result !== DMARC_NO_RESULT && result !== DMARC_PASS

const kindOf = (record: DmarcRecord): DmarcRowKind => {
  if (record.dkimAligned) return record.spfAligned ? DMARC_ROW_KINDS.BOTH : DMARC_ROW_KINDS.DKIM_ONLY
  if (record.spfAligned) return DMARC_ROW_KINDS.SPF_ONLY
  const changed = record.signatures.some(
    (signature) => broke(signature) && sharesDmarcDomain(signature.domain, record.from),
  )
  if (changed) return DMARC_ROW_KINDS.CHANGED
  return record.signatures.some(passed) || record.senders.some(passed)
    ? DMARC_ROW_KINDS.UNALIGNED
    : DMARC_ROW_KINDS.NEITHER
}

const rowOf = (record: DmarcRecord, reporter: string): DmarcRow => ({
  id: '',
  address: record.address,
  count: record.count,
  passes: record.dkimAligned || record.spfAligned,
  kind: kindOf(record),
  disposition: record.disposition,
  from: record.from,
  dkim: checkOf(record.dkimAligned, record.signatures, record.from),
  spf: checkOf(record.spfAligned, record.senders, record.from),
  record,
  reporters: [reporter],
})

const rowsOf = (reports: DmarcReport[]): DmarcRow[] => {
  const rows = new Map<string, DmarcRow>()
  for (const { records, reporter } of reports) {
    for (const record of records) {
      const key = JSON.stringify({ ...record, count: 0 })
      const row = rows.get(key)
      if (!row) {
        rows.set(key, rowOf(record, reporter))
      } else {
        row.count += record.count
        if (!row.reporters.includes(reporter)) row.reporters.push(reporter)
      }
    }
  }
  const sorted = [...rows.values()].toSorted(
    (left, right) => right.count - left.count || left.address.localeCompare(right.address),
  )
  sorted.forEach((row, index) => {
    row.id = String(index)
  })
  return sorted
}

const daysOf = (reports: DmarcReport[]): number => {
  const days = new Set<number>()
  for (const { begin, end } of reports) {
    if (begin === null) continue
    const first = Math.floor(begin / DMARC_DAY_SECONDS)
    const last = Math.max(first, Math.floor(((end ?? begin) - 1) / DMARC_DAY_SECONDS))
    for (let day = first; day <= last && day - first < DMARC_MAX_DAYS; day += 1) days.add(day)
  }
  return days.size
}

const adviceOf = (policy: DmarcPolicy, messages: number, failing: number): DmarcAdviceId => {
  if (messages === 0) return DMARC_ADVICE_IDS.UNREAD
  if (policy.policy === DMARC_DISPOSITIONS.REJECT) {
    return failing > 0 ? DMARC_ADVICE_IDS.REJECT_FAILING : DMARC_ADVICE_IDS.REJECT_CLEAN
  }
  if (policy.policy === DMARC_DISPOSITIONS.QUARANTINE) {
    return failing > 0 ? DMARC_ADVICE_IDS.QUARANTINE_FAILING : DMARC_ADVICE_IDS.QUARANTINE_CLEAN
  }
  return failing > 0 ? DMARC_ADVICE_IDS.NONE_FAILING : DMARC_ADVICE_IDS.NONE_CLEAN
}

const passes = (record: DmarcRecord): boolean => record.dkimAligned || record.spfAligned

const isSamePolicy = (left: DmarcReport, right: DmarcReport): boolean => {
  const sides = [left, right].map(({ policy }) => {
    const subdomains = policy.subdomains || policy.policy
    return {
      asked: [policy.policy, subdomains].join(DMARC_KEY_SEPARATOR),
      added: [policy.missing || subdomains, policy.testing === DMARC_TEST_MODE].join(
        DMARC_KEY_SEPARATOR,
      ),
    }
  })
  const [one, other] = sides
  const bothNew = [left, right].every(({ form }) => form === DMARC_FORMS.RFC9990)
  return one?.asked === other?.asked && (!bothNew || one?.added === other?.added)
}

const domainViewOf = (domain: string, reports: DmarcReport[]): DmarcDomainView => {
  const latest = reports.reduce((newest, report) =>
    (report.end ?? 0) > (newest.end ?? 0) ? report : newest,
  )
  const { policy } = latest
  let messages = 0
  let failing = 0
  for (const { records } of reports) {
    for (const record of records) {
      messages += record.count
      if (!passes(record)) failing += record.count
    }
  }
  return {
    domain,
    policy,
    changed: reports.some((report) => !isSamePolicy(report, latest)),
    messages,
    failing,
    days: daysOf(reports),
    advice: adviceOf(policy, messages, failing),
  }
}

const domainViewsOf = (reports: DmarcReport[]): DmarcDomainView[] => {
  const byDomain = new Map<string, DmarcReport[]>()
  for (const report of reports) {
    const beside = byDomain.get(report.policy.domain)
    if (beside) beside.push(report)
    else byDomain.set(report.policy.domain, [report])
  }
  return [...byDomain]
    .map(([domain, its]) => domainViewOf(domain, its))
    .toSorted((left, right) => right.messages - left.messages)
}

const reportKey = (report: DmarcReport): string =>
  report.reportId
    ? [report.reporter, report.policy.domain, report.reportId, report.begin].join(
        DMARC_KEY_SEPARATOR,
      )
    : JSON.stringify(report)

const earliest = (moments: (number | null)[]): number | null =>
  moments.reduce((least, at) => (at !== null && (least === null || at < least) ? at : least), null)

const latestOf = (moments: (number | null)[]): number | null =>
  moments.reduce((most, at) => (at !== null && (most === null || at > most) ? at : most), null)

export const dmarcViewOf = (opened: DmarcReport[]): DmarcView => {
  const unique = new Map<string, DmarcReport>()
  for (const report of opened) {
    const key = reportKey(report)
    if (!unique.has(key)) unique.set(key, report)
  }
  const reports = [...unique.values()]
  const view: DmarcView = {
    reports,
    repeated: opened.length - reports.length,
    reporters: [...new Set(reports.map(({ reporter }) => reporter))],
    domains: domainViewsOf(reports),
    begin: earliest(reports.map(({ begin }) => begin)),
    end: latestOf(reports.map(({ end }) => end)),
    messages: 0,
    passing: 0,
    quarantined: 0,
    rejected: 0,
    rows: rowsOf(reports),
  }
  for (const row of view.rows) {
    view.messages += row.count
    if (row.passes) view.passing += row.count
    if (row.disposition === DMARC_DISPOSITIONS.QUARANTINE) view.quarantined += row.count
    if (row.disposition === DMARC_DISPOSITIONS.REJECT) view.rejected += row.count
  }
  return view
}
