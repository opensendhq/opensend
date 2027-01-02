import { ADMIN_TEST_PATHS } from '@/constants/admin-test-paths'
import { afterEach, beforeEach, describe, expect, setSystemTime, test } from 'bun:test'
import {
  ADMIN_TEST_API,
  ADMIN_TEST_BILLING,
  ADMIN_TEST_BLANK_SLOT,
  ADMIN_TEST_CHANGE,
  ADMIN_TEST_DOMAIN_EVENT,
  ADMIN_TEST_DOMAIN_ROW,
  ADMIN_TEST_COUNTRIES,
  ADMIN_TEST_COUNTRIES_MORE,
  ADMIN_TEST_DAY,
  ADMIN_TEST_DAY_COUNTS,
  ADMIN_TEST_DAY_VALUES,
  ADMIN_TEST_EARLIER_DAY,
  ADMIN_TEST_EMAIL_ROW,
  ADMIN_TEST_INVOICE,
  ADMIN_TEST_INVOICE_REASONS,
  ADMIN_TEST_INVOICE_STATES,
  ADMIN_TEST_MAILBOX,
  ADMIN_TEST_MIDNIGHT,
  ADMIN_TEST_ENV,
  ADMIN_TEST_NO_MATCH_SLOT,
  ADMIN_TEST_NOW,
  ADMIN_TEST_OVERVIEW,
  ADMIN_TEST_PLAN_NEXT,
  ADMIN_TEST_RECEIVED,
  ADMIN_TEST_RECORD,
  ADMIN_TEST_SENDING,
  ADMIN_TEST_SENDING_FIGURES,
  ADMIN_TEST_SENDING_ROWS,
  ADMIN_TEST_SENDING_SERIES,
  ADMIN_TEST_SUBSCRIPTION,
  ADMIN_TEST_SUMMARY,
  ADMIN_TEST_USAGE_STATES,
  ADMIN_TEST_VISIT_FIGURES,
  ADMIN_TEST_VISIT_ROW,
  ADMIN_TEST_VISIT_ROWS,
  ADMIN_TEST_VISIT_SERIES,
} from '@/constants/admin-tests'
import { ADMIN_UNKNOWN, ADMIN_USAGE_STATES } from '@repo/api/constants/admin-contract'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  AdminBillingSubscription,
  AdminUserRow,
  AdminWorkspaceBillingBody,
  AdminWorkspaceRow,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const format = await import('@/lib/admin-format')
const rows = await import('@/lib/admin-rows')
const figures = await import('@/lib/admin-figures')
const facts = await import('@/lib/admin-facts')
const sends = await import('@/lib/admin-sends')
const visits = await import('@/lib/admin-visits')
const { adminEmpty } = await import('@/lib/admin-empty')

const neverText = m['admin.list.never']()
const unknownText = m['admin.list.unknown']()

const userRow = (changes: Partial<AdminUserRow> = {}): AdminUserRow => ({
  id: 'u_1',
  name: 'Ada Lovelace',
  email: 'ada@example.test',
  verified: true,
  twoFactor: false,
  admin: false,
  methods: ['google', 'github'],
  workspaces: 2,
  createdAt: `${ADMIN_TEST_EARLIER_DAY}T09:30:00.000Z`,
  lastSeenAt: null,
  ...changes,
})

const workspaceRow = (changes: Partial<AdminWorkspaceRow> = {}): AdminWorkspaceRow => ({
  id: 'ws_1',
  name: 'Analytical Engines',
  slug: 'engines',
  plan: { id: 'pro', name: 'Pro', interval: 'month', renewsAt: null, paidUntil: null, cancelsAt: null, next: null, held: false, owes: false },
  owner: { userId: 'u_1', name: 'Ada', email: 'ada@example.test' },
  members: 3,
  domains: 1,
  sent: 12_345,
  createdAt: `${ADMIN_TEST_EARLIER_DAY}T09:30:00.000Z`,
  ...changes,
})

beforeEach(() => {
  setSystemTime(new Date(ADMIN_TEST_NOW))
})

afterEach(() => {
  setSystemTime()
})

describe('how the panel writes numbers and times', () => {
  test('a count has its thousands marked', () => {
    expect(format.adminCount(0)).toBe('0')
    expect(format.adminCount(1234567)).toBe('1,234,567')
  })

  test('a share is a percentage, and a share of nothing is nothing', () => {
    expect(format.adminShare(1, 4)).toBe('25%')
    expect(format.adminShare(1, 3)).toBe('33.3%')
    expect(format.adminShare(0, 0)).toBe('0%')
    expect(format.adminShare(5, 0)).toBe('0%')
  })

  test('a moment that is missing or broken reads as never, and nothing throws', () => {
    expect(format.adminDay(null)).toBe(neverText)
    expect(format.adminMoment(null)).toBe(neverText)
    expect(format.adminAgo(null)).toBe(neverText)
    expect(format.adminDay('not a date')).toBe(neverText)
    expect(format.adminMoment('')).toBe(neverText)
    expect(format.adminAgo('not a date')).toBe(neverText)
    expect(format.adminDay(`${ADMIN_TEST_DAY}T12:00:00.000Z`)).toContain('2026')
    expect(format.adminAgo(new Date(ADMIN_TEST_NOW - 3 * 3_600_000).toISOString())).toBe('3 hours ago')
  })

  test('a country is named, an unknown one says so, and a code that is none stays as it came', () => {
    expect(format.adminCountry('DE')).toBe('Germany')
    expect(format.adminCountry('US')).toBe('United States')
    expect(format.adminCountry(null)).toBe(unknownText)
    expect(format.adminCountry('')).toBe(unknownText)
    expect(format.adminCountry(ADMIN_UNKNOWN)).toBe(unknownText)
    expect(format.adminCountry('??')).toBe('??')
  })

  test('the points of a chart keep their order and skip a day that is none', () => {
    const points = format.adminTimePoints(ADMIN_TEST_DAY_VALUES)
    expect(points.map((point) => point.count)).toEqual(ADMIN_TEST_DAY_COUNTS)
    expect(points[0]?.day).toBe(`${ADMIN_TEST_EARLIER_DAY}T00:00:00.000Z`)
    expect(points[0]?.tick).toContain('1')
    expect(points[1]?.tooltipLabel).toContain('2026')
    expect(format.adminTimePoints([])).toEqual([])
  })
})

describe('how the panel writes a row', () => {
  test('an email row names its first reader and how many more, its state and where it came from', () => {
    expect(rows.adminEmailItem(ADMIN_TEST_EMAIL_ROW)).toEqual({
      id: 'em_1',
      workspaceId: 'ws_acme',
      workspace: 'Acme Mail',
      sent: format.adminMoment(ADMIN_TEST_EMAIL_ROW.createdAt),
      to: m['admin.emails.more']({ first: 'reader@customer.test', count: '2' }),
      subject: 'Welcome aboard',
      from: 'Acme <hello@acme.test>',
      status: m['admin.emailStatuses.bounced'](),
      statusBadge: 'danger',
      origin: m['admin.emailOrigins.broadcast'](),
      test: true,
    })
    const bare = rows.adminEmailItem({
      ...ADMIN_TEST_EMAIL_ROW,
      to: [],
      recipients: 0,
      subject: '',
      status: 'melted',
      origin: 'api',
      mode: 'live',
    })
    expect(bare).toMatchObject({
      to: m['admin.emails.nobody'](),
      subject: m['admin.emails.noSubject'](),
      status: unknownText,
      statusBadge: 'neutral',
      origin: m['admin.emailOrigins.api'](),
      test: false,
    })
    expect(rows.adminEmailItem({ ...ADMIN_TEST_EMAIL_ROW, recipients: 1 }).to).toBe('reader@customer.test')
  })

  test('a domain row names its workspace, its state, how many records are verified and its region', () => {
    expect(rows.adminDomainListItem(ADMIN_TEST_DOMAIN_ROW)).toEqual({
      id: 'dom_1',
      name: 'acme.test',
      workspace: 'Acme Mail',
      state: m['admin.domainStates.pending'](),
      stateBadge: 'warning',
      records: m['admin.domains.records']({ verified: '2', total: '3' }),
      receiving: m['admin.list.yes'](),
      region: m['admin.regions.euWest1'](),
      added: format.adminDay(ADMIN_TEST_DOMAIN_ROW.createdAt),
    })
    const gone = rows.adminDomainListItem({ ...ADMIN_TEST_DOMAIN_ROW, workspaceName: null, receiving: false })
    expect([gone.workspace, gone.receiving]).toEqual([m['admin.domains.workspaceGone'](), m['admin.list.no']()])
  })

  test('a record, an event, a mailbox and a received email are written for a person', () => {
    expect(rows.adminRecordItem(ADMIN_TEST_RECORD, 0)).toMatchObject({
      id: 'rec_1',
      type: 'MX',
      priority: '10',
      state: m['admin.domainStates.verified'](),
      stateBadge: 'success',
    })
    expect(rows.adminRecordItem({ ...ADMIN_TEST_RECORD, id: '', priority: null }, 4)).toMatchObject({ id: '4', priority: '' })
    expect(rows.adminDomainEventItem(ADMIN_TEST_DOMAIN_EVENT, 3)).toMatchObject({
      id: '3',
      title: 'Domain verified',
      stateBadge: 'danger',
      when: format.adminMoment(ADMIN_TEST_DOMAIN_EVENT.at),
    })
    expect(rows.adminMailboxItem(ADMIN_TEST_MAILBOX)).toMatchObject({
      id: 'support@acme.test',
      received: '1,234',
      spam: '2',
    })
    expect(rows.adminReceivedItem(ADMIN_TEST_RECEIVED)).toMatchObject({
      from: m['admin.received.named']({ name: 'A Customer', address: 'customer@elsewhere.test' }),
      subject: m['admin.emails.noSubject'](),
      files: '2',
      spam: true,
      cut: false,
    })
    expect(rows.adminReceivedItem({ ...ADMIN_TEST_RECEIVED, fromName: null }).from).toBe('customer@elsewhere.test')
  })

  test('a change says what each field was and became, in words', () => {
    expect(rows.adminChangeItem(ADMIN_TEST_CHANGE)).toEqual({
      id: 'chg_1',
      when: format.adminMoment(ADMIN_TEST_CHANGE.at),
      by: 'Ada',
      what: [
        m['admin.changes.field']({ field: m['admin.settings.nameLabel'](), from: 'Old', to: 'New' }),
        m['admin.changes.field']({
          field: m['admin.settings.replyToLabel'](),
          from: m['admin.changes.none'](),
          to: 'help@x.test',
        }),
        m['admin.changes.field']({
          field: m['admin.settings.twoFactorLabel'](),
          from: m['admin.changes.off'](),
          to: m['admin.changes.on'](),
        }),
      ],
    })
    expect(rows.adminChangeItem({ ...ADMIN_TEST_CHANGE, adminName: '' }).by).toBe(ADMIN_TEST_CHANGE.adminEmail)
  })

  test('a user row names every way of signing in and says never for someone not seen', () => {
    expect(rows.adminUserItem(userRow())).toEqual({
      id: 'u_1',
      email: 'ada@example.test',
      name: 'Ada Lovelace',
      methods: `${m['admin.methods.google']()}, ${m['admin.methods.github']()}`,
      workspaces: '2',
      lastSeen: neverText,
      joined: format.adminDay(`${ADMIN_TEST_EARLIER_DAY}T09:30:00.000Z`),
      admin: false,
    })
  })

  test('a plan is named from the price list, an unpaid one by its own words, an unknown one as stored', () => {
    expect(rows.adminPlanLabel('pro')).toBe('Pro')
    expect(rows.adminPlanLabel('max', 'Something else')).toBe('Max')
    expect(rows.adminPlanLabel('none', 'No plan stored')).toBe(m['admin.plans.none']())
    expect(rows.adminPlanLabel('legacy', 'Legacy plan')).toBe('Legacy plan')
    expect(rows.adminPlanLabel('legacy')).toBe('legacy')
    expect(rows.adminPlanLabel(null)).toBe(unknownText)
    expect(rows.adminPlanLabel('')).toBe(unknownText)
    expect(rows.adminPlanLabel(ADMIN_UNKNOWN, ADMIN_UNKNOWN)).toBe(unknownText)
    expect(rows.adminPlanBadge('pro')).toBe('success')
    expect(rows.adminPlanBadge('free')).toBe('neutral')
    expect(rows.adminPlanBadge('none')).toBe('warning')
    expect(rows.adminPlanBadge(null)).toBe('neutral')
  })

  test('the emails of a paid plan go on past the number, unless an invoice for extra emails is open', () => {
    const { plan } = workspaceRow()
    const free = { ...plan, id: 'free', name: 'Free' }
    const legacy = { ...plan, id: 'legacy', name: 'Legacy plan' }
    expect(rows.adminUsageGoesOn(plan, 'transactional')).toBe(true)
    expect(rows.adminUsageGoesOn(plan, 'marketing')).toBe(true)
    expect(rows.adminUsageGoesOn(plan, 'contacts')).toBe(false)
    expect(rows.adminUsageGoesOn({ ...plan, owes: true }, 'transactional')).toBe(false)
    expect(rows.adminUsageGoesOn(free, 'transactional')).toBe(false)
    expect(rows.adminUsageGoesOn(legacy, 'transactional')).toBe(false)
  })

  test('a workspace with no name or no owner says so', () => {
    expect(rows.adminWorkspaceItem(workspaceRow())).toMatchObject({
      name: 'Analytical Engines',
      plan: 'Pro',
      planBadge: 'success',
      owner: 'ada@example.test',
      members: '3',
      sent: '12,345',
    })
    const bare = rows.adminWorkspaceItem(workspaceRow({ name: '', owner: null }))
    expect(bare.name).toBe(m['admin.workspaces.unnamed']())
    expect(bare.owner).toBe(m['admin.workspaces.noOwner']())
  })

  test('a visit says who came, from where, with what and from which site', () => {
    const base = ADMIN_TEST_VISIT_ROW
    const device = m['admin.visits.deviceOn']({
      browser: m['admin.browsers.chrome'](),
      system: m['admin.systems.macos'](),
    })
    expect(rows.adminVisitItem(base)).toMatchObject({
      page: ADMIN_TEST_PATHS.PRICING,
      visitor: m['admin.visits.anonymous'](),
      place: m['admin.visits.placeOf']({ city: 'Berlin', country: rows.adminPlaceOf(null, 'DE') }),
      device: `${device}, ${m['admin.devices.desktop']()}`,
      source: m['admin.visits.direct'](),
    })
    expect(rows.adminVisitItem({ ...base, known: true }).visitor).toBe(m['admin.visits.known']())
    expect(rows.adminVisitItem({ ...base, userId: 'u_gone' }).visitor).toBe(m['admin.visits.gone']())
    expect(rows.adminVisitItem({ ...base, userId: 'u_1', email: 'lin@example.com' }).visitor).toBe('lin@example.com')
    expect(rows.adminVisitItem({ ...base, bot: 'google', botReason: 'agent' }).visitor).toBe(
      m['admin.visits.botVisitor']({ bot: m['admin.bots.google']() }),
    )
    expect(rows.adminVisitItem({ ...base, botReason: 'datacenter' }).visitor).toBe(
      m['admin.visits.botVisitor']({ bot: m['admin.botReasons.datacenter']() }),
    )
    expect(rows.adminVisitItem({ ...base, referrerHost: 'google.com' }).source).toBe('google.com')
    expect(rows.adminVisitItem({ ...base, city: null, countryCode: null, path: '' })).toMatchObject({
      place: unknownText,
      page: unknownText,
    })
  })

  test('a membership of a closed workspace shows no plan, and a state nobody knows is unknown', () => {
    const item = rows.adminMembershipItem({
      workspaceId: 'ws_gone',
      workspaceName: null,
      plan: null,
      role: 'owner',
      status: 'frozen',
      joinedAt: `${ADMIN_TEST_EARLIER_DAY}T09:30:00.000Z`,
      lastActiveAt: null,
    })
    expect(item).toMatchObject({
      workspace: m['admin.user.workspaceGone'](),
      plan: '',
      role: m['admin.roles.owner'](),
      state: unknownText,
      stateBadge: 'neutral',
      lastActive: neverText,
    })
  })

  test('a sender shows its rates, and one that sent nothing shows none', () => {
    expect(rows.adminSenderItem({ workspaceId: 'ws_1', name: 'Acme', ...ADMIN_TEST_SENDING.totals })).toEqual({
      id: 'ws_1',
      name: 'Acme',
      sent: '200',
      delivered: '80%',
      opened: '150%',
      clicked: '25%',
      bounced: '5%',
      complained: '0.5%',
    })
    expect(
      rows.adminSenderItem({
        workspaceId: 'ws_2',
        name: null,
        sent: 0,
        delivered: 0,
        opened: 0,
        clicked: 0,
        bounced: 0,
        complained: 0,
      }),
    ).toEqual({
      id: 'ws_2',
      name: m['admin.home.senderGone'](),
      sent: '0',
      delivered: '0%',
      opened: '0%',
      clicked: '0%',
      bounced: '0%',
      complained: '0%',
    })
  })
})

describe('how the panel writes its figures', () => {
  test('while nothing has loaded every figure has its label and no value', () => {
    for (const list of [
      figures.adminOverviewFigures(undefined),
      figures.adminVisitFigures(undefined),
      figures.adminSendingFigures(undefined),
    ]) {
      expect(list.length).toBeGreaterThan(2)
      expect(new Set(list.map((figure) => figure.id)).size).toBe(list.length)
      for (const figure of list) {
        expect(figure.label.length).toBeGreaterThan(0)
        expect([figure.value, figure.detail]).toEqual(['', ''])
      }
    }
  })

  test('the overview says the total, what was added and what was added before', () => {
    const [people, workspaces, paid, sent, delivered, visited] = figures.adminOverviewFigures(ADMIN_TEST_OVERVIEW)
    expect(people?.value).toBe('1,200')
    expect(people?.detail).toBe(m['admin.home.addedDetail']({ added: '40', before: '25' }))
    expect(workspaces?.value).toBe('900')
    expect(paid?.value).toBe('90')
    expect(paid?.detail).toBe(m['admin.home.paidDetail']({ share: '10%' }))
    expect(sent?.value).toBe('5,000')
    expect(sent?.detail).toContain('4,000')
    expect(delivered?.value).toBe('98%')
    expect(delivered?.detail).toContain('2,000')
    expect(delivered?.detail).toContain('300')
    expect(visited?.value).toBe('12')
    expect(visited?.detail).toContain('9')
  })

  test('the figures of sending count opens and clicks of what was delivered, and the rest of what was sent', () => {
    const shown = figures.adminSendingFigures(ADMIN_TEST_SENDING.totals)
    expect<unknown>(shown.map((figure) => [figure.id, figure.value])).toEqual(ADMIN_TEST_SENDING_FIGURES)
    const [sent, delivered, opened, clicked, bounced] = shown
    expect(sent?.detail).toBe('')
    expect(delivered?.detail).toBe(m['admin.workspace.rateOfSent']({ share: '80%' }))
    expect(opened?.detail).toBe(m['admin.workspace.rateOfDelivered']({ share: '150%' }))
    expect(clicked?.detail).toBe(m['admin.workspace.rateOfDelivered']({ share: '25%' }))
    expect(bounced?.detail).toBe(m['admin.workspace.rateOfSent']({ share: '5%' }))
  })

  test('beside the time before, every figure of sending says what it was then', () => {
    const shown = figures.adminSendingFigures(ADMIN_TEST_SENDING.totals, ADMIN_TEST_SENDING.before)
    expect(shown.map((figure) => figure.detail)).toEqual([
      m['admin.systemMails.beforeDetail']({ before: '90' }),
      m['admin.systemMails.shareDetail']({ share: '80%', before: '88' }),
      m['admin.sends.engagedDetail']({ share: '150%', before: '70' }),
      m['admin.sends.engagedDetail']({ share: '25%', before: '6' }),
      m['admin.systemMails.shareDetail']({ share: '5%', before: '2' }),
      m['admin.systemMails.shareDetail']({ share: '0.5%', before: '0' }),
    ])
  })

  test('the lines of the sending chart hold one row for each day', () => {
    expect<unknown>(
      sends.adminSendingRows(ADMIN_TEST_SENDING).map((row) => [row.sent, row.opened, row.clicked]),
    ).toEqual(ADMIN_TEST_SENDING_ROWS)
    expect(sends.adminSendingRows(undefined)).toEqual([])
    expect<unknown>(
      sends.adminSendingSeries(ADMIN_TEST_SENDING).map((series) => [series.id, series.total]),
    ).toEqual(ADMIN_TEST_SENDING_SERIES)
    expect(sends.adminSendingSeries(undefined).every((series) => series.total === 0)).toBe(true)
  })

  test('the figures of visits count visitors, signed-in visits and bots, and nobody visiting is zero', () => {
    const shown = figures.adminVisitFigures(ADMIN_TEST_SUMMARY).map((figure) => [figure.id, figure.value])
    expect<unknown>(shown).toEqual(ADMIN_TEST_VISIT_FIGURES)
    expect(figures.adminVisitFigures(ADMIN_TEST_SUMMARY)[2]?.detail).toContain('25%')
    expect(figures.adminVisitFigures({ ...ADMIN_TEST_SUMMARY, visits: 0, signedIn: 0 })[2]?.detail).toContain('0%')
  })

  test('the lines of the visits chart hold one row for each day', () => {
    expect<unknown>(
      visits.adminVisitRows(ADMIN_TEST_SUMMARY).map((row) => [row.visits, row.visitors]),
    ).toEqual(ADMIN_TEST_VISIT_ROWS)
    expect(visits.adminVisitRows(undefined)).toEqual([])
    expect<unknown>(
      visits.adminVisitSeries(ADMIN_TEST_SUMMARY).map((series) => [series.id, series.total]),
    ).toEqual(ADMIN_TEST_VISIT_SERIES)
    expect(visits.adminShareIds(ADMIN_TEST_COUNTRIES, '')).toEqual(ADMIN_TEST_COUNTRIES)
    expect(visits.adminShareIds(ADMIN_TEST_COUNTRIES, 'US')).toEqual(ADMIN_TEST_COUNTRIES)
    expect(visits.adminShareIds(ADMIN_TEST_COUNTRIES, 'FR')).toEqual(ADMIN_TEST_COUNTRIES_MORE)
  })
})

describe('what the page of one thing lists about it', () => {
  test('nothing is listed before it has loaded', () => {
    expect(facts.adminUserFacts(undefined)).toBeNull()
    expect(facts.adminWorkspaceFacts(undefined)).toBeNull()
  })

  test('the id and the address of a user are fields that can be copied', () => {
    const listed = facts.adminUserFacts({
      ...userRow(),
      updatedAt: `${ADMIN_TEST_DAY}T09:30:00.000Z`,
      visits: 7,
      memberships: [],
      sessions: [],
      changes: [],
    })
    expect(listed?.find((item) => item.id === 'id')).toMatchObject({ value: 'u_1', copy: 'u_1', field: true })
    expect(listed?.find((item) => item.id === 'email')).toMatchObject({ copy: 'ada@example.test', field: true })
    expect(listed?.find((item) => item.id === 'visits')?.value).toBe('7')
    expect(new Set(listed?.map((item) => item.id)).size).toBe(listed?.length ?? 0)
  })

  test('a workspace that is ending shows when, and one that is not shows when it renews', () => {
    const body = {
      ...workspaceRow(),
      updatedAt: `${ADMIN_TEST_DAY}T09:30:00.000Z`,
      billingEmail: '',
      replyTo: '',
      requireTwoFactor: false,
      usage: [],
      memberList: [],
      domainList: [],
      counts: [],
      sentEver: 99,
      sending: {
        days: [],
        totals: { sent: 0, delivered: 0, opened: 0, clicked: 0, bounced: 0, complained: 0 },
      },
      ownerTwoFactor: false,
      changes: [],
    }
    const renewing = facts.adminWorkspaceFacts(body)
    expect(renewing?.some((item) => item.id === 'renews')).toBe(true)
    expect(renewing?.some((item) => item.id === 'cancels')).toBe(false)
    expect(renewing?.find((item) => item.id === 'id')).toMatchObject({ copy: 'ws_1', field: true })
    expect(renewing?.find((item) => item.id === 'billingEmail')?.field).toBe(false)
    const ending = facts.adminWorkspaceFacts({
      ...body,
      plan: { ...body.plan, cancelsAt: ADMIN_TEST_MIDNIGHT },
    })
    const stateOf = (plan: Partial<AdminWorkspaceRow['plan']>) =>
      facts
        .adminBillingPlanFacts({ ...body, plan: { ...body.plan, ...plan } }, undefined)
        .find((item) => item.id === 'state')?.value
    expect(stateOf({})).toBe('Paying')
    expect(stateOf({ owes: true })).toBe('Paying, extra emails unpaid')
    expect(stateOf({ owes: true, held: true })).toBe('Waiting for a payment')
    expect(stateOf({ owes: true, interval: null })).toBe('Not paying, extra emails unpaid')
    expect(stateOf({ next: ADMIN_TEST_PLAN_NEXT })).toStartWith('Paying, moves to Starter on ')
    expect(
      stateOf({ cancelsAt: ADMIN_TEST_MIDNIGHT, next: ADMIN_TEST_PLAN_NEXT }),
    ).toStartWith('Cancelled, ends ')
    const extraOf = (billing: AdminWorkspaceBillingBody | undefined) =>
      facts.adminBillingPlanFacts(body, billing).find((item) => item.id === 'extraMonth')?.value
    expect(extraOf(ADMIN_TEST_BILLING)).toBe('4,200 for $2.52')
    expect(extraOf(undefined)).toBe(m['admin.list.none']())
    const ceilingOf = (limit: number | null | undefined) =>
      facts
        .adminBillingPlanFacts(
          body,
          limit === undefined
            ? undefined
            : { ...ADMIN_TEST_BILLING, extra: { ...ADMIN_TEST_BILLING.extra, limit } },
        )
        .find((item) => item.id === 'extraCeiling')?.value
    expect(ceilingOf(10_000)).toBe('10,000 a month')
    expect(ceilingOf(0)).toBe('Zero, so sending stops at the limits')
    expect(ceilingOf(null)).toBe(m['admin.list.none']())
    expect(ceilingOf(undefined)).toBe(m['admin.list.none']())
    expect(ending?.some((item) => item.id === 'cancels')).toBe(true)
    expect(ending?.some((item) => item.id === 'renews')).toBe(false)
  })
})

describe('the billing of a workspace', () => {
  test('an invoice says in words what it is for and where it stands', () => {
    const row = rows.adminOrderItem(ADMIN_TEST_INVOICE)
    expect(row).toMatchObject({ product: 'Pro', number: 'A-1', reason: 'Renewal', state: 'Paid' })
    expect(row.amount).toContain('36.20')
    for (const [status, shown] of Object.entries(ADMIN_TEST_INVOICE_STATES)) {
      expect(rows.adminOrderItem({ ...ADMIN_TEST_INVOICE, status }).state).toBe(shown)
    }
    for (const [reason, shown] of Object.entries(ADMIN_TEST_INVOICE_REASONS)) {
      expect(rows.adminOrderItem({ ...ADMIN_TEST_INVOICE, reason }).reason).toBe(shown)
    }
  })

  test('a subscription says when it ends, or that it renews', () => {
    const endsOf = (changes: Partial<AdminBillingSubscription>) =>
      rows.adminSubscriptionItem({ ...ADMIN_TEST_SUBSCRIPTION, ...changes }).ends
    expect(endsOf({})).toBe('Renews')
    expect(endsOf({ endsAt: ADMIN_TEST_MIDNIGHT })).toStartWith('Ends ')
    expect(
      endsOf({ endsAt: ADMIN_TEST_MIDNIGHT, endedAt: ADMIN_TEST_MIDNIGHT }),
    ).toStartWith('Ended ')
  })

  test('a report of extra emails says whether it arrived', () => {
    for (const state of valuesOf(ADMIN_USAGE_STATES)) {
      const row = rows.adminUsageItem({ id: 'use_1', at: ADMIN_TEST_MIDNIGHT, emails: 12_500, state })
      expect([row.emails, row.state]).toEqual(['12,500', ADMIN_TEST_USAGE_STATES[state]])
    }
  })
})

describe('what an empty list says', () => {
  test('a list that was narrowed says nothing matches, and one that was not says nothing is there yet', () => {
    expect(adminEmpty(false, ADMIN_TEST_BLANK_SLOT, ADMIN_TEST_NO_MATCH_SLOT)).toBe(ADMIN_TEST_BLANK_SLOT)
    expect(adminEmpty(true, ADMIN_TEST_BLANK_SLOT, ADMIN_TEST_NO_MATCH_SLOT)).toBe(ADMIN_TEST_NO_MATCH_SLOT)
  })
})
