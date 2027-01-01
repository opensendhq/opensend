import {
  AMAZON_SES_DKIM_LABEL,
  AMAZON_SES_DKIM_NOBODYS,
  AMAZON_SES_DKIM_STATUSES,
  AMAZON_SES_DKIM_ZONE,
  AMAZON_SES_DMARC_LABEL,
  AMAZON_SES_DMARC_SHAPE,
  AMAZON_SES_DMARC_VALUE,
  AMAZON_SES_DNS_HEARD_MS,
  AMAZON_SES_DOMAIN_DETAILS,
  AMAZON_SES_DOT,
  AMAZON_SES_MX_PRIORITY,
  AMAZON_SES_OTHER_KEYS,
  AMAZON_SES_RECORD_IDS,
  AMAZON_SES_SPF_NEEDS,
  AMAZON_SES_SPF_SHAPE,
  AMAZON_SES_SPF_VALUE,
  amazonSesForeignMx,
} from '#api/constants/amazon-ses'
import {
  DASHBOARD_DNS_PRIORITY,
  DASHBOARD_DNS_TRAILING_DOT,
} from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_RECORD_TTL } from '#api/constants/dashboard-platform'
import { DASHBOARD_DNS_TYPES, DASHBOARD_DOMAIN_STATUSES } from '#api/constants/dashboard-sets'
import { DASHBOARD_VISIT_IPV4 } from '#api/constants/dashboard-visits'
import { amazonSesPlaceOf } from '#api/lib/dashboard/amazon-ses-place'
import { isDnsReached } from '#api/lib/dashboard/dns'
import { domainReadOf } from '#api/lib/dashboard/domains'
import { isLately } from '#api/lib/dashboard/lately'
import { platformRecordHostOf } from '#api/lib/dashboard/platform-domains'
import type {
  AmazonSesIdentity,
  AmazonSesRecordsAsked,
  AmazonSesRecordsRead,
  AmazonSesRecordsTold,
  AmazonSesRecordWanted,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'
import type {
  DashboardDomainRecordRow,
  DashboardDomainRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardDnsType } from '#api/types/types/dashboard-sets'

const { A, CNAME, MX, TXT } = DASHBOARD_DNS_TYPES

const { PENDING, VERIFIED } = DASHBOARD_DOMAIN_STATUSES

const { SUCCESS } = AMAZON_SES_DKIM_STATUSES

const plainOf = (answer: string): string =>
  answer
    .trim()
    .toLowerCase()
    .replace(DASHBOARD_DNS_PRIORITY, '')
    .replace(DASHBOARD_DNS_TRAILING_DOT, '')

const rowOf = (
  { id, type, name, value }: AmazonSesRecordWanted,
  domain: string,
  seen: boolean,
): DashboardDomainRecordRow => ({
  id,
  type,
  host: platformRecordHostOf(name, domain),
  value,
  priority: type === MX ? AMAZON_SES_MX_PRIORITY : null,
  ttl: DASHBOARD_PLATFORM_RECORD_TTL,
  status: seen ? VERIFIED : PENDING,
})

export const amazonSesParentsOf = (domain: string): string[] => {
  const labels = domain.split(AMAZON_SES_DOT)
  return labels.slice(1, -1).map((_, index) => labels.slice(index + 1).join(AMAZON_SES_DOT))
}

const answersTo = async (
  { dns, tools }: DashboardAmazonSes,
  name: string,
  type: DashboardDnsType,
): Promise<string[] | null> => {
  try {
    const answers = await tools.lookup(name, type)
    dns.answeredAt = tools.now()
    return answers
  } catch (error) {
    if (isDnsReached(error)) dns.answeredAt = tools.now()
    return null
  }
}

const unknownOf = (wanted: AmazonSesRecordWanted): AmazonSesRecordsAsked => ({
  records: [],
  details: [],
  unknown: [wanted],
})

const asBefore = (
  known: DashboardDomainRow,
  wanted: AmazonSesRecordWanted,
  said: readonly string[],
): AmazonSesRecordsAsked => {
  const { unanswered, unreached } = AMAZON_SES_DOMAIN_DETAILS
  const note = domainReadOf(known)
  const wasGuessed = note.includes(unreached)
  const records = known.records.filter(
    ({ id, status }) => id === wanted.id && (!wasGuessed || status === VERIFIED),
  )
  const details = said.filter((detail) => note.includes(detail))
  const wasRead = known.records.length > 0 && !wasGuessed && !note.includes(unanswered)
  const isKnown = wasRead || records.length > 0 || details.length > 0
  return isKnown ? { records, details, unknown: [] } : unknownOf(wanted)
}

const unknownShown = (
  { dns, tools }: DashboardAmazonSes,
  domain: string,
  unknown: AmazonSesRecordWanted[],
): AmazonSesRecordsTold => {
  if (unknown.length === 0) return { records: [], details: [] }
  const { unanswered, unreached } = AMAZON_SES_DOMAIN_DETAILS
  const isReached = isLately(dns.answeredAt, tools.now(), AMAZON_SES_DNS_HEARD_MS)
  return isReached
    ? { records: [], details: [unanswered] }
    : { records: unknown.map((wanted) => rowOf(wanted, domain, false)), details: [unreached] }
}

const isPublished = async (
  link: DashboardAmazonSes,
  known: DashboardDomainRow,
  { id, type, name, value }: AmazonSesRecordWanted,
): Promise<boolean> => {
  const answers = (await answersTo(link, name, type))?.map(plainOf)
  if (!answers) {
    return known.records.some(
      (record) => record.id === id && record.value === value && record.status === VERIFIED,
    )
  }
  return type === TXT
    ? answers.some((answer) => AMAZON_SES_SPF_SHAPE.test(answer) && answer.includes(AMAZON_SES_SPF_NEEDS))
    : answers.includes(value)
}

const signingOf = (domain: string, { dkim }: AmazonSesIdentity): AmazonSesRecordWanted[] =>
  dkim.origin === AMAZON_SES_OTHER_KEYS
    ? []
    : dkim.tokens.map((token, index) => ({
        id: `${AMAZON_SES_RECORD_IDS.DKIM}-${index + 1}`,
        type: CNAME,
        name: [token, AMAZON_SES_DKIM_LABEL, domain].join(AMAZON_SES_DOT),
        value: [token, dkim.zone || AMAZON_SES_DKIM_ZONE].join(AMAZON_SES_DOT),
      }))

const answersAddresses = async (
  link: DashboardAmazonSes,
  name: string,
): Promise<boolean | null> => {
  const answers = await answersTo(link, name, A)
  return (
    answers &&
    answers.length > 0 &&
    answers.every((answer) => DASHBOARD_VISIT_IPV4.test(answer))
  )
}

const isProxied = async (
  link: DashboardAmazonSes,
  domain: string,
  unseen: AmazonSesRecordWanted | undefined,
): Promise<boolean> => {
  if (!unseen) return false
  const [targets, hasAddresses] = await Promise.all([
    answersTo(link, unseen.name, CNAME),
    answersAddresses(link, unseen.name),
  ])
  if (targets?.length !== 0 || !hasAddresses) return false
  const nobodys = [AMAZON_SES_DKIM_NOBODYS, AMAZON_SES_DKIM_LABEL, domain].join(AMAZON_SES_DOT)
  return (await answersAddresses(link, nobodys)) === false
}

const bouncesOf = (region: string, { mailFrom }: AmazonSesIdentity): AmazonSesRecordWanted[] => [
  {
    id: AMAZON_SES_RECORD_IDS.BOUNCE_MX,
    type: MX,
    name: mailFrom.domain,
    value: `feedback-smtp.${region}.amazonses.com`,
  },
  {
    id: AMAZON_SES_RECORD_IDS.BOUNCE_TXT,
    type: TXT,
    name: mailFrom.domain,
    value: AMAZON_SES_SPF_VALUE,
  },
]

const policyOf = async (
  link: DashboardAmazonSes,
  known: DashboardDomainRow,
): Promise<AmazonSesRecordsAsked> => {
  const names = [known.name, ...amazonSesParentsOf(known.name)].map((name) =>
    [AMAZON_SES_DMARC_LABEL, name].join(AMAZON_SES_DOT),
  )
  const answers = await Promise.all(names.map((name) => answersTo(link, name, TXT)))
  const [own, ...above] = answers.map((given) =>
    given?.find((answer) => AMAZON_SES_DMARC_SHAPE.test(answer.trim())),
  )
  const isCovered = answers[0] !== null && above.some(Boolean)
  const wanted: AmazonSesRecordWanted = {
    id: AMAZON_SES_RECORD_IDS.DMARC,
    type: TXT,
    name: names[0] ?? '',
    value: own?.trim() ?? AMAZON_SES_DMARC_VALUE,
  }
  if (!own && isCovered) return { records: [], details: [], unknown: [] }
  if (!own && answers.includes(null)) return asBefore(known, wanted, [])
  return { records: [rowOf(wanted, known.name, Boolean(own))], details: [], unknown: [] }
}

const arrivalsOf = async (
  link: DashboardAmazonSes,
  known: DashboardDomainRow,
): Promise<AmazonSesRecordsAsked> => {
  const { mixedMx } = AMAZON_SES_DOMAIN_DETAILS
  const wanted: AmazonSesRecordWanted = {
    id: AMAZON_SES_RECORD_IDS.RECEIVING,
    type: MX,
    name: known.name,
    value: `inbound-smtp.${link.region}.amazonaws.com`,
  }
  const foreign = amazonSesForeignMx(wanted.value)
  const hosts = (await answersTo(link, known.name, MX))?.map(plainOf)
  const wasHere = amazonSesPlaceOf(known.platformDomainId)?.region === link.region
  if (!hosts) return wasHere ? asBefore(known, wanted, [foreign, mixedMx]) : unknownOf(wanted)
  const own = hosts.includes(wanted.value)
  const mixed = hosts.some((host) => host !== wanted.value)
  if (mixed && !own) return { records: [], details: [foreign], unknown: [] }
  return {
    records: [rowOf(wanted, known.name, own)],
    details: mixed ? [mixedMx] : [],
    unknown: [],
  }
}

export const amazonSesRecordsOf = async (
  link: DashboardAmazonSes,
  known: DashboardDomainRow,
  identity: AmazonSesIdentity,
  receiving: boolean,
): Promise<AmazonSesRecordsRead> => {
  const domain = known.name
  const keptIn = (
    wanted: AmazonSesRecordWanted[],
    confirmed: boolean,
  ): Promise<DashboardDomainRecordRow[]> =>
    Promise.all(
      wanted.map(async (record) =>
        rowOf(record, domain, confirmed || (await isPublished(link, known, record))),
      ),
    )
  const signed = signingOf(domain, identity)
  const [signing, bounces, policy, arrivals] = await Promise.all([
    keptIn(signed, identity.dkim.status === SUCCESS),
    keptIn(bouncesOf(link.region, identity), identity.mailFrom.status === SUCCESS),
    policyOf(link, known),
    receiving ? arrivalsOf(link, known) : { records: [], details: [], unknown: [] },
  ])
  const shown = unknownShown(link, domain, [...policy.unknown, ...arrivals.unknown])
  const unseen = signed.find((_, index) => signing[index]?.status === PENDING)
  return {
    records: [...signing, ...bounces, ...policy.records, ...arrivals.records, ...shown.records],
    details: [...policy.details, ...arrivals.details, ...shown.details],
    seen: !unseen,
    proxied: await isProxied(link, domain, unseen),
  }
}
