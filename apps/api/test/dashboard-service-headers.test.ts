import { describe, expect, test } from 'bun:test'
import { AMAZON_SES_HEADERS_RELAYED } from '#api/constants/amazon-ses'
import { AMAZON_SES_HEADERS_MAX } from '#api/constants/amazon-ses-names'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_SMTP_AGENT } from '#api/constants/dashboard-smtp'
import { amazonSesHeadersTaken } from '#api/lib/dashboard/amazon-ses-headers'
import { cloudflareEmailHeadersTaken } from '#api/lib/dashboard/cloudflare-email-headers'
import { openEmailHeadersTaken } from '#api/lib/dashboard/open-email-headers'
import { amazonWorld, letter as amazonLetter, SUB as AMAZON_SUB, WORKSPACE } from '#api-test/amazon-ses-world'
import { cloudflareWorld, letter as cloudflareLetter } from '#api-test/cloudflare-world'
import { letter as openEmailLetter, openEmailWorld } from '#api-test/open-email-world'

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const RELAY = { 'user-agent': `${DASHBOARD_SMTP_AGENT}0.6.0` }

const EXCHANGE = {
  'Thread-Topic': 'Invoice',
  'X-MS-Has-Attach': 'yes',
  'Accept-Language': 'en-US',
  'x-originating-ip': '[203.0.113.7]',
  'x-ms-publictraffictype': 'Email',
  'x-ms-traffictypediagnostic': 'AM0:EE_',
  'x-ms-office365-filtering-correlation-id': '1f0b',
  'x-ld-processed': 'acme',
  'x-ms-exchange-senderadcheck': '1',
  'x-ms-exchange-antispam-relay': '0',
  'x-microsoft-antispam': 'BCL:0;',
  'x-microsoft-antispam-message-info': 'abc=',
  'x-forefront-antispam-report': 'CIP:255.255.255.255',
  'x-ms-exchange-antispam-messagedata-chunkcount': '1',
  'x-ms-exchange-antispam-messagedata-0': 'def=',
  'X-OriginatorOrg': 'acme.test',
  'X-MS-Exchange-CrossTenant-AuthAs': 'Internal',
  'X-MS-Exchange-CrossTenant-Id': '9',
  'Thread-Index': 'AQHZ',
  'In-Reply-To': '<question@example.net>',
}

const PROGRAMS: Record<string, Record<string, string>> = {
  Thunderbird: { 'User-Agent': 'Mozilla Thunderbird', Autocrypt: 'addr=hello@acme.test', 'X-Mozilla-Draft-Info': 'internal/draft' },
  Exchange: EXCHANGE,
  Discourse: {
    'Discourse-Post-Id': '12',
    'Auto-Submitted': 'auto-generated',
    'List-Unsubscribe': '<https://forum.example/u>',
    'Feedback-ID': 'acme:discourse',
    Precedence: 'list',
  },
  'a mail that asks for a receipt': { 'Disposition-Notification-To': 'hello@acme.test', 'Return-Receipt-To': 'hello@acme.test' },
  'a script on behalf of another': { Sender: 'robot@acme.test', 'Errors-To': 'robot@acme.test', 'Resent-From': 'me@acme.test' },
  Outlook: { Importance: 'High', Priority: 'Urgent', 'X-Priority': '1 (Highest)', Expires: 'Fri, 01 Jan 2027 10:00:00 +0100' },
  'a program that came from Amazon': { 'X-SES-CONFIGURATION-SET': 'main', 'X-Order': '42' },
}

const THROUGH_AMAZON: Record<string, string[]> = {
  'a script on behalf of another': ['Errors-To', 'Resent-From'],
  'a program that came from Amazon': ['X-Order'],
}

const THROUGH_CLOUDFLARE: Record<string, Record<string, string>> = {
  Thunderbird: { 'X-Mozilla-Draft-Info': 'internal/draft' },
  Exchange: Object.fromEntries(Object.entries(EXCHANGE).filter(([name]) => name !== 'Accept-Language')),
  Discourse: { 'Auto-Submitted': 'auto-generated', 'List-Unsubscribe': '<https://forum.example/u>', Precedence: 'list' },
  'a mail that asks for a receipt': {},
  'a script on behalf of another': {},
  Outlook: { Importance: 'high', Priority: 'urgent', 'X-Priority': '1 (Highest)', Expires: 'Fri, 01 Jan 2027 10:00:00 +0100' },
  'a program that came from Amazon': { 'X-SES-CONFIGURATION-SET': 'main', 'X-Order': '42' },
}

describe('a mail that came over SMTP leaves through Cloudflare', () => {
  test.each(Object.keys(PROGRAMS))('as %s writes it, without the headers Cloudflare refuses', async (program) => {
    const { api, call, domainAdded, store } = cloudflareWorld('memory')
    await domainAdded()
    const headers = PROGRAMS[program]!
    const kept = THROUGH_CLOUDFLARE[program]!
    const sent = await call('POST', EMAILS, { ...cloudflareLetter, headers }, RELAY)
    expect(sent.status).toBe(200)
    expect(api.state.sends).toHaveLength(1)
    expect(api.state.sends[0]!.body.headers ?? {}).toEqual(kept)
    expect((await store.get('emails', 'ws_demo', sent.body.id))!.headers).toEqual(kept)
  })

  test('and the same header from a program that calls the API is refused by name', async () => {
    const { api, call, domainAdded } = cloudflareWorld('memory')
    await domainAdded()
    const refused = await call('POST', EMAILS, { ...cloudflareLetter, headers: PROGRAMS.Thunderbird }, { 'user-agent': 'node' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('User-Agent')
    expect(api.state.sends).toHaveLength(0)
  })

  test('with the words Cloudflare knows, whatever the letters an API caller chose', async () => {
    const { api, call, domainAdded } = cloudflareWorld('memory')
    await domainAdded()
    expect((await call('POST', EMAILS, { ...cloudflareLetter, headers: { Importance: 'High' } })).status).toBe(200)
    expect(api.state.sends[0]!.body.headers).toEqual({ Importance: 'high' })
  })
})

describe('a mail that came over SMTP leaves through OpenEmail', () => {
  const SIGNED = {
    'Content-Language': 'en-US',
    'Authentication-Results': 'mx.acme.test; spf=pass',
    'X-Envelope-From': 'hello@acme.test',
    'X-Order': '42',
  }

  test.each(Object.keys(PROGRAMS))(
    'as %s writes it, in the order it was written',
    async (program) => {
      const { api, call, domainAdded, store } = openEmailWorld('memory')
      await domainAdded()
      const headers = PROGRAMS[program]!
      const sent = await call('POST', EMAILS, { ...openEmailLetter, headers }, RELAY)
      expect(sent.status).toBe(200)
      const { 'In-Reply-To': inReplyTo, ...custom } = headers
      const [mail] = api.sent()
      expect(mail!.body.headers ?? {}).toEqual(custom)
      expect(mail!.body.inReplyTo).toBe(inReplyTo)
      expect((await store.get('emails', 'ws_demo', sent.body.id))!.headers).toEqual(headers)
    },
  )

  test('without the ones OpenEmail writes itself, and a program that calls the API is refused by name', async () => {
    const { api, call, domainAdded } = openEmailWorld('memory')
    await domainAdded()
    expect(
      (await call('POST', EMAILS, { ...openEmailLetter, headers: SIGNED }, RELAY)).status,
    ).toBe(200)
    expect(api.sent()[0]!.body.headers).toEqual({ 'Content-Language': 'en-US', 'X-Order': '42' })
    const refused = await call(
      'POST',
      EMAILS,
      { ...openEmailLetter, headers: SIGNED },
      { 'user-agent': 'node' },
    )
    expect(refused.status).toBe(422)
    expect(api.sent()).toHaveLength(1)
  })

  test('with no name OpenEmail could not read, and the thread before the rest', () => {
    const many = Object.fromEntries(
      Array.from({ length: 40 }, (_, index) => [`X-Part-${index}`, String(index)]),
    )
    const taken = openEmailHeadersTaken({
      ...many,
      'X Odd': 'a',
      'X-Ü': 'b',
      'In-Reply-To': '<question@example.net>',
      'List-Id': 'a.acme.test',
    })
    expect(Object.keys(taken)).toHaveLength(23)
    expect(Object.keys(taken)).toEqual(expect.arrayContaining(['In-Reply-To', 'List-Id', 'X-Part-0']))
  })
})

describe('a mail that came over SMTP with no header of its own', () => {
  test('leaves as it is, through each service', async () => {
    const openEmail = openEmailWorld('memory')
    await openEmail.domainAdded()
    expect((await openEmail.call('POST', EMAILS, openEmailLetter, RELAY)).status).toBe(200)
    expect(openEmail.api.sent()).toHaveLength(1)
    const cloudflare = cloudflareWorld('memory')
    await cloudflare.domainAdded()
    expect((await cloudflare.call('POST', EMAILS, cloudflareLetter, RELAY)).status).toBe(200)
    expect(cloudflare.api.state.sends).toHaveLength(1)
    const amazon = amazonWorld('memory')
    await amazon.ready()
    expect((await amazon.call('POST', EMAILS, amazonLetter, RELAY)).status).toBe(200)
    expect(amazon.api.state.sends).toHaveLength(1)
  })
})

describe('what Cloudflare takes of a header', () => {
  test.each([
    [{ Importance: 'highest' }, {}],
    [{ Precedence: 'first-class' }, {}],
    [{ Expires: '0' }, {}],
    [{ 'Reply-By': '31 Dec 2026 10:00 GMT' }, { 'Reply-By': '31 Dec 2026 10:00 GMT' }],
    [{ 'List-Unsubscribe': 'https://acme.test/u' }, {}],
    [{ 'List-Unsubscribe': '<http://acme.test/u>, <mailto:u@acme.test>' }, {}],
    [{ 'List-Unsubscribe': '<mailto:u@acme.test>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' }, { 'List-Unsubscribe': '<mailto:u@acme.test>' }],
    [
      { 'list-unsubscribe': '<https://acme.test/u>', 'list-unsubscribe-post': 'List-Unsubscribe=One-Click' },
      { 'list-unsubscribe': '<https://acme.test/u>', 'list-unsubscribe-post': 'List-Unsubscribe=One-Click' },
    ],
    [{ 'List-Unsubscribe': '<https://acme.test/u>', 'List-Unsubscribe-Post': 'list-unsubscribe=one-click' }, { 'List-Unsubscribe': '<https://acme.test/u>' }],
    [{ 'Auto-Submitted': 'auto-notified' }, {}],
    [{ 'Auto-Submitted': 'auto-notified; owner-email="me@acme.test"' }, { 'Auto-Submitted': 'auto-notified; owner-email="me@acme.test"' }],
    [{ 'Auto-Submitted': 'auto-generated' }, { 'Auto-Submitted': 'auto-generated' }],
    [{ 'OTP-Token': '"123456"; origin="http://acme.test"' }, {}],
    [{ 'OTP-Token': '"123456"; origin="https://acme.test"' }, { 'OTP-Token': '"123456"; origin="https://acme.test"' }],
    [{ 'X-Long': 'я'.repeat(998), 'X-Order': '42' }, { 'X-Long': 'я'.repeat(998), 'X-Order': '42' }],
    [{ 'X-Long': '語'.repeat(998), 'X-Order': '42' }, { 'X-Order': '42' }],
    [{ 'X-Empty': '   ', constructor: 'a', toString: 'b' }, {}],
  ] as [Record<string, string>, Record<string, string>][])('of %p is %p', (given, taken) => {
    expect(cloudflareEmailHeadersTaken(given)).toEqual(taken)
  })

  test('is never more than it takes in all, and the thread goes before the rest', () => {
    const many = Object.fromEntries(Array.from({ length: 18 }, (_, index) => [`X-Part-${index}`, 'ü'.repeat(998)]))
    const taken = cloudflareEmailHeadersTaken({ ...many, 'In-Reply-To': '<question@example.net>', 'List-Id': 'a.acme.test' })
    const bytes = Object.entries(taken).reduce((sum, [name, value]) => sum + name.length + 4 + new TextEncoder().encode(value).byteLength, 0)
    expect(bytes).toBeLessThanOrEqual(16_384)
    expect(Object.keys(taken)).toEqual(expect.arrayContaining(['In-Reply-To', 'List-Id', 'X-Part-0']))
    expect(Object.keys(taken).length).toBeLessThan(20)
  })
})

describe('a mail that came over SMTP leaves through Amazon SES', () => {
  const headersOfSent = (world: ReturnType<typeof amazonWorld>): Record<string, string> => {
    const [last] = world.api.state.sends.slice(-1)
    const given = (last as any).body.Content.Simple.Headers ?? []
    return Object.fromEntries(given.map(({ Name, Value }: any) => [Name, Value]))
  }

  test.each(Object.keys(PROGRAMS))('as %s writes it', async (program) => {
    const world = amazonWorld('memory')
    await world.ready()
    const headers = PROGRAMS[program]!
    const sent = await world.call('POST', EMAILS, { ...amazonLetter, headers }, RELAY)
    expect(sent.status).toBe(200)
    const kept = headersOfSent(world)
    expect((await world.store.get('emails', WORKSPACE, sent.body.id))!.headers).toEqual(kept)
    const taken = THROUGH_AMAZON[program] ?? Object.keys(headers)
    expect(Object.keys(kept).length).toBe(Math.min(AMAZON_SES_HEADERS_RELAYED, taken.length))
    expect(taken).toEqual(expect.arrayContaining(Object.keys(kept)))
    for (const name of Object.keys(kept)) expect(kept[name]).toBe(headers[name]!)
  })

  test('with the headers of its thread and its own before those of the program that wrote it', async () => {
    const world = amazonWorld('memory')
    await world.ready()
    await world.call('POST', EMAILS, { ...amazonLetter, headers: EXCHANGE }, RELAY)
    expect(Object.keys(headersOfSent(world))).toEqual(
      expect.arrayContaining(['In-Reply-To', 'Thread-Topic', 'Thread-Index', 'Accept-Language', 'X-MS-Has-Attach']),
    )
    const refused = await world.call('POST', EMAILS, { ...amazonLetter, headers: EXCHANGE })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain(`at most ${AMAZON_SES_HEADERS_MAX} headers`)
  })

  test('with room for the two that a topic adds', async () => {
    const world = amazonWorld('memory')
    await world.ready()
    const topic = await world.call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Invoices' })
    await world.call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: amazonLetter.to })
    const letter = { ...amazonLetter, from: `Acme <hello@${AMAZON_SUB}>`, topicId: topic.body.id, headers: EXCHANGE }
    expect((await world.call('POST', EMAILS, letter, RELAY)).status).toBe(200)
    const names = Object.keys(headersOfSent(world))
    expect(names).toHaveLength(AMAZON_SES_HEADERS_MAX)
    expect(names).toEqual(expect.arrayContaining(['List-Unsubscribe', 'List-Unsubscribe-Post', 'In-Reply-To']))
  })

  test.each([
    [`Robot <robot@${AMAZON_SUB}>`, true],
    [`robot@${AMAZON_SUB.toUpperCase()}`, true],
    ['robot@other.test', false],
    ['nobody', false],
  ])('with a Sender of %p or without it, since Amazon wants its domain verified too', async (sender, isKept) => {
    const world = amazonWorld('memory')
    await world.ready()
    const headers = { Sender: sender }
    expect((await world.call('POST', EMAILS, { ...amazonLetter, headers }, RELAY)).status).toBe(200)
    expect(headersOfSent(world)).toEqual(isKept ? headers : {})
    const named = await world.call('POST', EMAILS, { ...amazonLetter, headers: { Sender: 'robot@other.test' } })
    expect(named.status).toBe(422)
    expect(named.body.error.message).toContain('robot@other.test')
  })

  test('without a value that is too long, and with the text of another language as it was written', () => {
    const ids = Array.from({ length: 40 }, (_, index) => `<message-number-${index}@example.net>`).join(' ')
    const taken = amazonSesHeadersTaken(
      { 'X-Long': 'a'.repeat(998), 'X-Hello': 'Grüße', 'X-Wide': 'ü'.repeat(900), References: ids },
      amazonLetter.from,
    )
    expect(Object.keys(taken)).toEqual(['X-Hello', 'References'])
    expect(taken['X-Hello']).toBe('Grüße')
    expect(taken.References!.length).toBeLessThanOrEqual(996)
    expect(taken.References).toEndWith('<message-number-39@example.net>')
  })
})
