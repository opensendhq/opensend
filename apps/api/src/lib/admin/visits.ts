import {
  ADMIN_CHOICES,
  ADMIN_NO_SOURCE,
  ADMIN_UNKNOWN,
  ADMIN_VISIT_KINDS,
} from '#api/constants/admin-contract'
import {
  ADMIN_SHARES_MAX,
  ADMIN_SQL,
  ADMIN_VISIT_ACCOUNTS_MAX,
  ADMIN_VISIT_FIELDS,
} from '#api/constants/admin-data'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import {
  adminBooleanOrNull,
  adminField,
  adminIso,
  adminIsoOrNull,
  adminJson,
  adminMarks,
  adminNumber,
  adminNumberOrNull,
  adminRow,
  adminRows,
  adminSpellings,
  adminTextOrNull,
  adminTotal,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminMissing } from '#api/lib/admin/refusal'
import type {
  AdminCount,
  AdminListBody,
  AdminVisitAccount,
  AdminVisitBody,
  AdminVisitDay,
  AdminVisitNetwork,
  AdminVisitRow,
  AdminVisitsSummary,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminClause,
  AdminCountRecord,
  AdminKnownRecord,
  AdminPage,
  AdminVisitAccountRecord,
  AdminVisitDayRecord,
  AdminVisitNetworkRecord,
  AdminVisitRecord,
  AdminVisitTotals,
  AdminVisitTotalsRecord,
  AdminVisitsInput,
  AdminWindow,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'

const visitRowOf = (record: AdminVisitRecord, data: unknown, known: Set<string>): AdminVisitRow => {
  const text = (name: string): string | null => adminTextOrNull(adminField(data, name))
  const userId = text('userId')
  const ip = text('ip')
  return {
    id: record.id,
    at: adminIso(adminNumber(record.createdAt)),
    surface: text('surface') ?? ADMIN_UNKNOWN,
    path: text('path') ?? '',
    userId,
    name: userId ? record.name : null,
    email: userId ? record.email : null,
    known: userId === null && ip !== null && known.has(ip),
    ip,
    countryCode: text('countryCode'),
    city: text('city'),
    browser: text('browser') ?? ADMIN_UNKNOWN,
    system: text('system') ?? ADMIN_UNKNOWN,
    device: text('device') ?? ADMIN_UNKNOWN,
    referrerHost: text('referrerHost'),
    bot: text('bot'),
    botReason: text('botReason'),
  }
}

const knownNetworks = async (
  db: DashboardSqlDatabase,
  records: AdminVisitRecord[],
): Promise<Set<string>> => {
  const anonymous = records.flatMap((record) => {
    const data = adminJson(record.data)
    const ip = adminTextOrNull(adminField(data, 'ip'))
    return ip && !adminTextOrNull(adminField(data, 'userId')) ? [ip] : []
  })
  const asked = [...new Set(anonymous)]
  if (!asked.length) return new Set()
  const rows = await adminRows<AdminKnownRecord>(
    db,
    `${ADMIN_SQL.VISIT_KNOWN}${adminMarks(asked.length)}${ADMIN_SQL.CLOSE}`,
    asked,
  )
  return new Set(rows.flatMap((row) => (typeof row.ip === 'string' ? [row.ip] : [])))
}

const fieldClause = (path: string, value: string): AdminClause =>
  value === ADMIN_UNKNOWN
    ? { sql: ADMIN_SQL.VISIT_FIELD_UNKNOWN, values: [path, path] }
    : { sql: ADMIN_SQL.VISIT_FIELD, values: [path, value] }

const searchClause = (search: string): AdminClause => {
  const [lowered = '', typed = '', raised = '', titled = ''] = adminSpellings(search)
  return {
    sql: ADMIN_SQL.VISIT_SEARCH,
    values: [lowered, lowered, lowered, typed, titled, lowered, lowered, lowered, typed, raised, titled],
  }
}

const clausesOf = (input: AdminVisitsInput): AdminClause[] => {
  const clauses: AdminClause[] = [
    { sql: ADMIN_SQL.VISIT_SCOPE, values: [DASHBOARD_GLOBAL_SCOPE] },
    { sql: ADMIN_SQL.VISIT_SINCE, values: [input.window.from] },
    { sql: ADMIN_SQL.VISIT_UNTIL, values: [input.window.to] },
  ]
  if (input.kind === ADMIN_VISIT_KINDS.PEOPLE) clauses.push({ sql: ADMIN_SQL.VISIT_PEOPLE, values: [] })
  if (input.kind === ADMIN_VISIT_KINDS.BOTS) clauses.push({ sql: ADMIN_SQL.VISIT_BOTS, values: [] })
  if (input.signed === ADMIN_CHOICES.YES) clauses.push({ sql: ADMIN_SQL.VISIT_SIGNED, values: [] })
  if (input.signed === ADMIN_CHOICES.NO) clauses.push({ sql: ADMIN_SQL.VISIT_UNSIGNED, values: [] })
  if (input.surface) clauses.push(fieldClause(ADMIN_VISIT_FIELDS.SURFACE, input.surface))
  if (input.network) clauses.push({ sql: ADMIN_SQL.VISIT_NETWORK, values: [input.network] })
  if (input.search) clauses.push(searchClause(input.search))
  if (input.country) clauses.push(fieldClause(ADMIN_VISIT_FIELDS.COUNTRY, input.country))
  if (input.browser) clauses.push(fieldClause(ADMIN_VISIT_FIELDS.BROWSER, input.browser))
  if (input.system) clauses.push(fieldClause(ADMIN_VISIT_FIELDS.SYSTEM, input.system))
  if (input.device) clauses.push(fieldClause(ADMIN_VISIT_FIELDS.DEVICE, input.device))
  return clauses
}

const pageOf = async (
  db: DashboardSqlDatabase,
  clauses: AdminClause[],
  page: AdminPage,
): Promise<AdminListBody<AdminVisitRow>> => {
  const where = adminWhere(clauses)
  const [records, total] = await Promise.all([
    adminRows<AdminVisitRecord>(db, `${ADMIN_SQL.VISITS}${where.sql}${ADMIN_SQL.VISITS_ORDER}`, [
      ...where.values,
      page.limit,
      page.offset,
    ]),
    adminTotal(db, `${ADMIN_SQL.VISITS_COUNT}${where.sql}`, where.values),
  ])
  const known = await knownNetworks(db, records)
  return {
    data: records.map((record) => visitRowOf(record, adminJson(record.data), known)),
    total,
    limit: page.limit,
    offset: page.offset,
  }
}

export const adminVisits = (
  db: DashboardSqlDatabase,
  input: AdminVisitsInput,
): Promise<AdminListBody<AdminVisitRow>> => pageOf(db, clausesOf(input), input)

export const adminUserVisits = (
  db: DashboardSqlDatabase,
  userId: string,
  page: AdminPage,
): Promise<AdminListBody<AdminVisitRow>> =>
  pageOf(db, [{ sql: ADMIN_SQL.VISIT_USER, values: [userId] }], page)

const accountOf = (record: AdminVisitAccountRecord): AdminVisitAccount[] => {
  const userId = adminTextOrNull(record.userId)
  return userId
    ? [
        {
          userId,
          name: record.name,
          email: record.email,
          visits: adminNumber(record.visits),
          lastAt: adminIso(adminNumber(record.lastAt)),
        },
      ]
    : []
}

const networkOf = async (
  db: DashboardSqlDatabase,
  ip: string | null,
): Promise<AdminVisitNetwork> => {
  if (!ip) return { visits: 0, firstAt: null, lastAt: null, accounts: [] }
  const [totals, accounts] = await Promise.all([
    adminRow<AdminVisitNetworkRecord>(db, ADMIN_SQL.VISIT_NETWORK_TOTALS, [ip]),
    adminRows<AdminVisitAccountRecord>(db, ADMIN_SQL.VISIT_ACCOUNTS, [ip, ADMIN_VISIT_ACCOUNTS_MAX]),
  ])
  return {
    visits: adminNumber(totals?.visits),
    firstAt: adminIsoOrNull(totals?.firstAt),
    lastAt: adminIsoOrNull(totals?.lastAt),
    accounts: accounts.flatMap(accountOf),
  }
}

export const adminVisit = async (db: DashboardSqlDatabase, id: string): Promise<AdminVisitBody> => {
  const record = await adminRow<AdminVisitRecord>(db, ADMIN_SQL.VISIT_ONE, [
    DASHBOARD_GLOBAL_SCOPE,
    id,
  ])
  if (!record) throw adminMissing()
  const data = adminJson(record.data)
  const text = (name: string): string | null => adminTextOrNull(adminField(data, name))
  const number = (name: string): number | null => adminNumberOrNull(adminField(data, name))
  const flag = (name: string): boolean | null => adminBooleanOrNull(adminField(data, name))
  const list = (name: string): string[] | null => {
    const held = adminField(data, name)
    return Array.isArray(held)
      ? held.flatMap((entry: unknown) => (typeof entry === 'string' && entry ? [entry] : []))
      : null
  }
  const row = visitRowOf(record, data, new Set())
  const network = await networkOf(db, row.ip)
  return {
    ...row,
    known: row.userId === null && network.accounts.length > 0,
    entry: adminField(data, 'entry') === true,
    referrer: text('referrer'),
    previousPath: text('previousPath'),
    utmSource: text('utmSource'),
    utmMedium: text('utmMedium'),
    utmCampaign: text('utmCampaign'),
    utmTerm: text('utmTerm'),
    utmContent: text('utmContent'),
    countryName: text('countryName'),
    regionCode: text('regionCode'),
    regionName: text('regionName'),
    postalCode: text('postalCode'),
    latitude: number('latitude'),
    longitude: number('longitude'),
    timezone: text('timezone'),
    continentCode: text('continentCode'),
    asnNumber: number('asnNumber'),
    asnName: text('asnName'),
    isEu: adminBooleanOrNull(adminField(data, 'isEu')),
    placeSource: text('placeSource'),
    userAgent: text('userAgent') ?? '',
    browserName: text('browserName'),
    browserVersion: text('browserVersion'),
    engineName: text('engineName'),
    engineVersion: text('engineVersion'),
    osName: text('osName'),
    osVersion: text('osVersion'),
    deviceVendor: text('deviceVendor'),
    deviceModel: text('deviceModel'),
    cpuArch: text('cpuArch'),
    language: text('language'),
    browserTimezone: text('browserTimezone'),
    screenWidth: number('screenWidth'),
    screenHeight: number('screenHeight'),
    viewportWidth: number('viewportWidth'),
    viewportHeight: number('viewportHeight'),
    pixelRatio: number('pixelRatio'),
    query: text('query'),
    title: text('title'),
    host: text('host'),
    viewId: text('viewId'),
    tabId: text('tabId'),
    languages: list('languages'),
    timezoneOffset: number('timezoneOffset'),
    colorDepth: number('colorDepth'),
    orientation: text('orientation'),
    touchPoints: number('touchPoints'),
    cores: number('cores'),
    memory: number('memory'),
    prefersDark: flag('prefersDark'),
    reducedMotion: flag('reducedMotion'),
    standalone: flag('standalone'),
    cookies: flag('cookies'),
    doNotTrack: flag('doNotTrack'),
    privacyControl: flag('privacyControl'),
    online: flag('online'),
    connection: text('connection'),
    downlink: number('downlink'),
    roundTrip: number('roundTrip'),
    saveData: flag('saveData'),
    navigation: text('navigation'),
    protocol: text('protocol'),
    firstByteMs: number('firstByteMs'),
    readyMs: number('readyMs'),
    loadMs: number('loadMs'),
    historyLength: number('historyLength'),
    hintBrands: list('hintBrands'),
    hintMobile: flag('hintMobile'),
    hintPlatform: text('hintPlatform'),
    hintPlatformVersion: text('hintPlatformVersion'),
    hintModel: text('hintModel'),
    hintArchitecture: text('hintArchitecture'),
    hintBitness: text('hintBitness'),
    colo: text('colo'),
    httpProtocol: text('httpProtocol'),
    tlsVersion: text('tlsVersion'),
    tcpRoundTrip: number('tcpRoundTrip'),
    acceptLanguage: text('acceptLanguage'),
    network,
  }
}

export const adminVisitTotals = async (
  db: DashboardSqlDatabase,
  from: number,
  to: number,
): Promise<AdminVisitTotals> => {
  const totals = await adminRow<AdminVisitTotalsRecord>(db, ADMIN_SQL.VISIT_TOTALS, [
    DASHBOARD_GLOBAL_SCOPE,
    from,
    to,
  ])
  return {
    visits: adminNumber(totals?.visits),
    visitors: adminNumber(totals?.visitors),
    people: adminNumber(totals?.people),
    signedIn: adminNumber(totals?.signedIn),
    bots: adminNumber(totals?.bots),
  }
}

export const adminVisitDays = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminVisitDay[]> => {
  const records = await adminRows<AdminVisitDayRecord>(db, ADMIN_SQL.VISIT_DAYS, [
    DASHBOARD_GLOBAL_SCOPE,
    window.from,
    window.to,
  ])
  return window.days.map((day) => {
    const held = records.find((record) => record.day === day)
    return {
      day,
      visits: adminNumber(held?.visits),
      visitors: adminNumber(held?.visitors),
      people: adminNumber(held?.people),
    }
  })
}

const countsOf = (records: AdminCountRecord[], fallback: string): AdminCount[] =>
  records.map((record) => ({
    id: adminTextOrNull(record.id) ?? fallback,
    count: adminNumber(record.count),
  }))

const sharesOf = async (
  db: DashboardSqlDatabase,
  path: string,
  fallback: string,
  window: AdminWindow,
): Promise<AdminCount[]> =>
  countsOf(
    await adminRows<AdminCountRecord>(db, ADMIN_SQL.VISIT_SHARES, [
      path,
      path,
      path,
      fallback,
      DASHBOARD_GLOBAL_SCOPE,
      window.from,
      window.to,
      ADMIN_SHARES_MAX,
    ]),
    fallback,
  )

const citiesOf = async (db: DashboardSqlDatabase, window: AdminWindow): Promise<AdminCount[]> =>
  countsOf(
    await adminRows<AdminCountRecord>(db, ADMIN_SQL.VISIT_CITIES, [
      ADMIN_UNKNOWN,
      DASHBOARD_GLOBAL_SCOPE,
      window.from,
      window.to,
      ADMIN_SHARES_MAX,
    ]),
    ADMIN_UNKNOWN,
  )

export const adminVisitsSummary = async (
  db: DashboardSqlDatabase,
  window: AdminWindow,
): Promise<AdminVisitsSummary> => {
  const [totals, before, days, pages, sources, surfaces, countries, cities, browsers, systems, devices] =
    await Promise.all([
      adminVisitTotals(db, window.from, window.to),
      adminVisitTotals(db, window.earlier.from, window.earlier.to),
      adminVisitDays(db, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.PATH, ADMIN_UNKNOWN, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.SOURCE, ADMIN_NO_SOURCE, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.SURFACE, ADMIN_UNKNOWN, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.COUNTRY, ADMIN_UNKNOWN, window),
      citiesOf(db, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.BROWSER, ADMIN_UNKNOWN, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.SYSTEM, ADMIN_UNKNOWN, window),
      sharesOf(db, ADMIN_VISIT_FIELDS.DEVICE, ADMIN_UNKNOWN, window),
    ])
  return {
    from: adminIso(window.from),
    to: adminIso(window.to),
    visits: totals.visits,
    visitors: totals.visitors,
    people: totals.people,
    signedIn: totals.signedIn,
    bots: totals.bots,
    visitsBefore: before.visits,
    visitorsBefore: before.visitors,
    peopleBefore: before.people,
    days,
    pages,
    sources,
    surfaces,
    countries,
    cities,
    browsers,
    systems,
    devices,
  }
}
