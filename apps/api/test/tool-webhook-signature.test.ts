import { describe, expect, test } from 'bun:test'
import { createHash, createHmac, type BinaryToTextEncoding } from 'node:crypto'
import { join, resolve } from 'node:path'

const PRODUCT_CODE = resolve(import.meta.dir, '../../../packages/app')

const load = (file: string) => import(join(PRODUCT_CODE, file))

const { webhookAnswerOf } = await load('lib/webhook-signature')
const { webhookHeadersOf } = await load('lib/webhook-headers')
const { webhookBodiesOf } = await load('lib/webhook-body')
const { webhookTestCommand, webhookTestOf } = await load('lib/webhook-test')
const {
  WEBHOOK_BODY_LIMIT,
  WEBHOOK_FORMATS,
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_HEADERS_LIMIT,
  WEBHOOK_TOLERANCE_S,
} = await load('constants/webhook-signature')
const { DOCS_INDEX } = await load('constants/docs-index.generated')
const { webhookHeaderFindings, webhookOwnFindings, webhookRows } = await load('lib/webhook-findings')
const { webhookExampleOf } = await load('lib/webhook-example')
const { WEBHOOK_RAW_BODIES } = await load('constants/webhook-raw-bodies')
const {
  SITE_TOOL_WEBHOOK_EXAMPLES,
  SITE_TOOL_WEBHOOK_SIGNATURE_CHECKER_COPY,
  webhookFormatsHead,
  webhookFormatsRows,
  webhookRawRows,
} = await load('constants/site-tool-webhook-signature-checker')
const { DOCS_LINKS } = await load('constants/docs-nav')
const { OPENSEND_SIGNATURE_TOLERANCE_S } = await import('@open-send/sdk/constants/client')

const PREFIX = 'whsec_'
const NOW = 1_798_765_432_000
const TIME = String(NOW / 1000)
const KEY = Buffer.from('example-secret-for-this-test')
const SECRET = `${PREFIX}${KEY.toString('base64')}`
const BODY = '{"id":"evt_1","type":"email.delivered","data":{"to":"ada@example.com","cost":1.50}}'

const mac = (key: string | Buffer, text: string, form: BinaryToTextEncoding = 'hex') =>
  createHmac('sha256', key).update(text).digest(form)

interface Given {
  headers?: string
  body?: string
  secret?: string
  own?: string
  asked?: string | null
  now?: number
}

const answer = (given: Given) =>
  webhookAnswerOf({
    headers: '',
    body: BODY,
    secret: SECRET,
    own: '',
    asked: null,
    now: NOW,
    ...given,
  })

const verdict = async (given: Given) => {
  const { verdict: found, gap, missing } = await answer(given)
  expect([gap, missing]).toEqual([null, []])
  return found
}

const standard = (body: string, key: string | Buffer = KEY) =>
  [
    'webhook-id: msg_1',
    `webhook-timestamp: ${TIME}`,
    `webhook-signature: v1,${mac(key, `msg_1.${TIME}.${body}`, 'base64')}`,
  ].join('\n')

const stripe = (body: string, secret = SECRET) =>
  `Stripe-Signature: t=${TIME},v1=${mac(secret, `${TIME}.${body}`)}`

describe('signatures the services publish', () => {
  test('ours, as the docs print it', async () => {
    const { headers, body, secret } = DOCS_INDEX.delivery
    const found = await verdict({ headers: JSON.stringify(headers), body, secret })
    expect(found.request.format.id).toBe(WEBHOOK_FORMAT_IDS.PRODUCT)
    expect(found.received).toMatchObject({ at: 0, changes: [], key: 'text', text: 'time.body' })
    expect(found.header).toBe(headers['opensend-signature'])
  })

  test('Svix', async () => {
    const found = await verdict({
      headers: [
        'svix-id: msg_loFOjxBNrRLzqYUf',
        'svix-timestamp: 1731705121',
        'svix-signature: v1,rAvfW3dJ/X/qxhsaXPOyyCGmRKsaKWcsNccKXlIktD0=',
      ].join('\n'),
      body: '{"event_type":"ping","data":{"success":true}}',
      secret: `${PREFIX}plJ3nmyCDGBKInavdOK15jsl`,
    })
    expect(found.request.format.id).toBe(WEBHOOK_FORMAT_IDS.SVIX)
    expect(found.received).toMatchObject({ changes: [], key: 'decoded', text: 'id.time.body' })
    expect(found.header).toBe('v1,rAvfW3dJ/X/qxhsaXPOyyCGmRKsaKWcsNccKXlIktD0=')
  })

  test('GitHub', async () => {
    const value = 'sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17'
    const found = await verdict({
      headers: `X-Hub-Signature-256: ${value}`,
      body: 'Hello, World!',
      secret: "It's a Secret to Everybody",
    })
    expect(found.received).toMatchObject({ changes: [], key: 'text', text: 'body' })
    expect(found.header).toBe(value)
    expect(found.age).toBeNull()
  })

  test('Slack', async () => {
    const value = 'v0=a2114d57b48eac39b9ad189dd8316235a7b4a8d21a10bd27519666489c69b503'
    const found = await verdict({
      headers: `X-Slack-Signature: ${value}\nX-Slack-Request-Timestamp: 1531420618`,
      body: 'token=xyzz0WbapA4vBCDEFasx0q6G&team_id=T1DC2JH3J&team_domain=testteamnow&channel_id=G8PSS9T3V&channel_name=foobar&user_id=U2CERLKJA&user_name=roadrunner&command=%2Fwebhook-collect&text=&response_url=https%3A%2F%2Fhooks.slack.com%2Fcommands%2FT1DC2JH3J%2F397700885554%2F96rGlfmibIGlgcZRskXaIFfN&trigger_id=398738663015.47445629121.803a0bc887a14d10d2c447fce8b6703c',
      secret: '8f742231b10e8888abcd99yyyzzz85a5',
    })
    expect(found.received).toMatchObject({ changes: [], key: 'text', text: 'v0:time:body' })
    expect(found.header).toBe(value)
  })

  test('Stripe, Standard Webhooks, Shopify and Mailgun, signed here as they describe it', async () => {
    const shopify = mac('shpss_example', BODY, 'base64')
    const mailgun = JSON.stringify({
      signature: { timestamp: TIME, token: 'a1b2', signature: mac('key', `${TIME}a1b2`) },
      'event-data': { event: 'opened' },
    })
    const all = [
      await verdict({ headers: stripe(BODY) }),
      await verdict({ headers: standard(BODY) }),
      await verdict({ headers: `X-Shopify-Hmac-Sha256: ${shopify}`, secret: 'shpss_example' }),
      await verdict({ body: mailgun, secret: 'key' }),
    ]
    expect(all.map(({ request }) => request.format.id)).toEqual([
      'stripe',
      'standard-webhooks',
      'shopify',
      'mailgun',
    ])
    expect(all.map(({ received }) => received?.changes)).toEqual([[], [], [], []])
  })
})

describe('headers, however they were copied', () => {
  const wanted = { 'svix-id': 'msg_1', 'svix-timestamp': '1731705121', 'svix-signature': 'v1,a/b+c=' }
  const shapes: Record<string, string> = {
    lines: 'svix-id: msg_1\nsvix-timestamp: 1731705121\nsvix-signature: v1,a/b+c=',
    capitals: 'Svix-Id: msg_1\r\nSvix-Timestamp:1731705121\r\nSVIX-SIGNATURE:   v1,a/b+c=',
    json: '{"svix-id":"msg_1","svix-timestamp":1731705121,"svix-signature":["v1,a/b+c="]}',
    nested: '{"headers":{"svix-id":"msg_1","svix-timestamp":"1731705121","svix-signature":"v1,a/b+c="}}',
    flat: '["svix-id","msg_1","svix-timestamp","1731705121","svix-signature","v1,a/b+c="]',
    rows: '[{"name":"svix-id","value":"msg_1"},{"name":"svix-timestamp","value":"1731705121"},{"name":"svix-signature","value":"v1,a/b+c="}]',
    node: "{\n  'svix-id': 'msg_1',\n  'svix-timestamp': '1731705121',\n  'svix-signature': 'v1,a/b+c='\n}",
    'node on one line': "{ 'svix-id': 'msg_1', 'svix-timestamp': '1731705121', 'svix-signature': 'v1,a/b+c=' }",
    curl: "curl https://example.com \\\n  -H 'svix-id: msg_1' \\\n  -H 'svix-timestamp: 1731705121' \\\n  -H \"svix-signature: v1,a/b+c=\" \\\n  -d '{}'",
    tuples: "[('Svix-Id', 'msg_1'), ('Svix-Timestamp', '1731705121'), ('Svix-Signature', 'v1,a/b+c=')]",
    php: '[HTTP_SVIX_ID] => msg_1\n[HTTP_SVIX_TIMESTAMP] => 1731705121\n[HTTP_SVIX_SIGNATURE] => v1,a/b+c=',
    ruby: '"HTTP_SVIX_ID" => "msg_1", "HTTP_SVIX_TIMESTAMP" => "1731705121", "HTTP_SVIX_SIGNATURE" => "v1,a/b+c="',
    environment: 'HTTP_SVIX_ID=msg_1\nHTTP_SVIX_TIMESTAMP=1731705121\nHTTP_SVIX_SIGNATURE=v1,a/b+c=',
    'name over value': 'svix-id\nmsg_1\nsvix-timestamp:\n1731705121\nsvix-signature\nv1,a/b+c=',
    'a whole request': 'POST /hooks HTTP/1.1\nHost: localhost:3000\nsvix-id: msg_1\nsvix-timestamp: 1731705121\nsvix-signature: v1,a/b+c=\n\n{"svix":1}',
  }

  for (const [name, text] of Object.entries(shapes)) {
    test(name, () => {
      const held = webhookHeadersOf(text)
      expect(Object.fromEntries(Object.keys(wanted).map((key) => [key, held.get(key)]))).toEqual(
        wanted,
      )
    })
  }

  test('a value that goes on over several lines, as the docs of Stripe print it', async () => {
    const signature = mac(SECRET, `${TIME}.${BODY}`)
    const found = await verdict({
      headers: `Stripe-Signature:\nt=${TIME},\nv1=${'0'.repeat(64)},\nv1=${signature},\nv0=${signature}`,
    })
    expect(found.received).toMatchObject({ at: 1, changes: [] })
    expect(found.request.aside).toEqual(['v0'])
  })

  test('only the value, without a name', async () => {
    const found = await verdict({ headers: `t=${TIME},v1=${mac(SECRET, `${TIME}.${BODY}`)}` })
    expect(found.request.format.id).toBe(WEBHOOK_FORMAT_IDS.OTHER)
    expect(found.received).toMatchObject({ key: 'text', text: 'time.body', changes: [] })
    const asked = await verdict({
      headers: `t=${TIME},v1=${mac(SECRET, `${TIME}.${BODY}`)}`,
      asked: WEBHOOK_FORMAT_IDS.STRIPE,
    })
    expect(asked.received).toMatchObject({ at: 0, changes: [] })
  })
})

describe('what was changed', () => {
  const pretty = JSON.stringify(JSON.parse(BODY), null, 2)
  const letters = '{"name":"Ada é 🚀","url":"https://example.com/a","html":"<b>&</b>"}'
  const unicode = '{"name":"Ada \\u00e9 \\ud83d\\ude80","url":"https://example.com/a","html":"<b>&</b>"}'
  const cases: [string, string, string, string[]][] = [
    ['nothing', BODY, BODY, []],
    ['a line break at the end', `${BODY}\n`, BODY, ['line']],
    ['white space around', BODY, ` ${BODY}\n`, ['trimmed']],
    ['Windows line breaks', pretty.replaceAll('\n', '\r\n'), pretty, ['returns']],
    ['formatted afterwards', BODY, `{\n "id": "evt_1",\n "type":"email.delivered", "data":{"to":"ada@example.com","cost":1.50}}`, ['compact']],
    ['written with spaces', BODY.replaceAll('":', '": ').replaceAll(',"', ', "'), BODY, ['spaced']],
    ['written over lines', pretty, JSON.stringify(JSON.parse(pretty)), ['indented']],
    ['four spaces', JSON.stringify(JSON.parse(BODY), null, 4), JSON.stringify(JSON.parse(BODY)), ['indented']],
    ['numbers written again', JSON.stringify(JSON.parse(BODY)), BODY, ['rewritten']],
    ['codes for letters', unicode, letters, ['codes']],
    ['letters for codes', letters, unicode, ['characters']],
    ['slashes', letters.replaceAll('/', '\\/'), letters, ['slashes']],
    ['slashes and codes', unicode.replaceAll('/', '\\/'), letters, ['slashes', 'codes']],
    ['marks of HTML', letters.replaceAll('<', '\\u003c').replaceAll('>', '\\u003e').replaceAll('&', '\\u0026'), letters, ['markup']],
  ]

  for (const [name, signed, given, changes] of cases) {
    test(name, async () => {
      const found = await verdict({ headers: stripe(signed), body: given })
      expect(found.received?.changes).toEqual(changes)
      const other = await verdict({ headers: standard(signed), body: given })
      expect(other.received?.changes).toEqual(changes)
    })
  }

  test('a field that was added fits nothing', async () => {
    const found = await verdict({ headers: stripe(BODY), body: BODY.replace('{', '{"x":1,') })
    expect(found.received).toBeNull()
    expect(found.expected).toHaveLength(64)
  })

  test('another secret fits nothing, and the two entries of Stripe say which one is wrong', async () => {
    const digest = createHash('sha256').update(BODY).digest('hex')
    const headers = `${stripe(BODY)},secret=whsec_${'*'.repeat(28)}${SECRET.slice(-4)},payload=${digest.slice(-8)}`
    const found = await verdict({ headers, secret: `${PREFIX}other` })
    expect(found.received).toBeNull()
    expect(found.request.secretEnd).toBe(SECRET.slice(-4))
    expect(found.bodyDigest.endsWith(found.request.bodyEnd)).toBe(true)
  })

  test('the time in milliseconds', async () => {
    const millis = String(NOW)
    const found = await verdict({
      headers: `Stripe-Signature: t=${millis},v1=${mac(SECRET, `${millis}.${BODY}`)}`,
    })
    expect([found.inMilliseconds, found.age]).toEqual([true, 0])
  })
})

describe('what the code of the reader worked out', () => {
  const right = `msg_1.${TIME}.${BODY}`
  const cases: [string, string, Record<string, unknown>][] = [
    ['the right one', mac(KEY, right, 'base64'), { writing: 'base64' }],
    ['with its version', `v1,${mac(KEY, right, 'base64')}`, { writing: 'base64' }],
    ['in hexadecimal', mac(KEY, right), { writing: 'hex' }],
    ['in capitals', mac(KEY, right).toUpperCase(), { writing: 'capitals' }],
    ['Base64 of the hexadecimal text', Buffer.from(mac(KEY, right)).toString('base64'), { writing: 'twice' }],
    ['the secret as text', mac(SECRET, right, 'base64'), { match: { key: 'text' } }],
    ['the secret not decoded', mac(SECRET.slice(6), right, 'base64'), { match: { key: 'rest' } }],
    ['a line break on the secret', mac(`${SECRET}\n`, right), { match: { key: 'line' } }],
    ['quotes on the secret', mac(`"${SECRET}"`, right), { match: { key: 'quoted' } }],
    ['the body alone', mac(KEY, BODY), { match: { text: 'body' } }],
    ['without the id', mac(KEY, `${TIME}.${BODY}`), { match: { text: 'time.body' } }],
    ['an empty body', mac(KEY, `msg_1.${TIME}.`), { match: { changes: ['empty'] } }],
    ['undefined', mac(KEY, `msg_1.${TIME}.undefined`), { match: { changes: ['undefined'] } }],
    ['a parsed object', mac(KEY, `msg_1.${TIME}.[object Object]`), { match: { changes: ['object'] } }],
    ['parsed and written again', mac(KEY, `msg_1.${TIME}.${JSON.stringify(JSON.parse(BODY))}`), { match: { changes: ['rewritten'] } }],
    ['two slips at once', mac(SECRET, `msg_1.${TIME}.${JSON.stringify(JSON.parse(BODY))}`), { match: { key: 'text', changes: ['rewritten'] } }],
    ['a plain hash', createHash('sha256').update(right).digest('hex'), { match: { hash: 'plain' } }],
    ['the secret joined on', createHash('sha256').update(SECRET + right).digest('hex'), { match: { hash: 'joined' } }],
    ['key and text swapped', createHmac('sha256', right).update(SECRET).digest('hex'), { match: { hash: 'swapped' } }],
    ['SHA-1', createHmac('sha1', KEY).update(right).digest('hex'), { writing: 'short', match: null }],
    ['SHA-512', createHmac('sha512', KEY).update(right).digest('base64'), { writing: 'long', match: null }],
    ['something else', 'not a signature', { writing: 'unreadable', match: null }],
    ['a value nothing gives', 'f'.repeat(64), { writing: 'hex', match: null }],
  ]

  for (const [name, own, wanted] of cases) {
    test(name, async () => {
      const found = await verdict({ headers: standard(BODY), own })
      expect(found.received?.changes).toEqual([])
      expect(found.own).toMatchObject(wanted)
    })
  }

  test('nothing given', async () => {
    expect((await verdict({ headers: standard(BODY) })).own).toBeNull()
  })
})

describe('the secret', () => {
  const notes = async (secret: string, headers = standard(BODY)) =>
    (await verdict({ headers, secret })).secret.notes

  test('is used without what hangs on it, and the page says so', async () => {
    const cases: [string, string[]][] = [
      [SECRET, []],
      [SECRET.slice(6), []],
      [` ${SECRET}\n`, ['spaces']],
      [`"${SECRET}"`, ['quotes']],
      [`v1,${SECRET}`, ['version']],
    ]
    for (const [secret, wanted] of cases) {
      const found = await verdict({ headers: standard(BODY), secret })
      expect([secret, found.secret.notes, found.received?.changes]).toEqual([secret, wanted, []])
    }
  })

  test('that is something else is named', async () => {
    expect(await notes('whpk_abcd')).toEqual(['public-key'])
    expect(await notes('whsec_*****abcd')).toEqual(['masked'])
    expect(await notes('whsec_not base64')).toEqual(['not-base64'])
    expect(await notes('sk_live_123', stripe(BODY))).toEqual(['api-key'])
    expect(await notes('we_123', stripe(BODY))).toEqual(['endpoint'])
  })
})

describe('a service that is not in the list', () => {
  const key = 'pdl_ntfset_example'

  test('its recipe is found', async () => {
    const cases: [string, string, string, string][] = [
      [`Linear-Signature: ${mac(key, BODY)}`, 'body', 'text', 'hex'],
      [`Paddle-Signature: ts=${TIME};h1=${mac(key, `${TIME}:${BODY}`)}`, 'time:body', 'text', 'hex'],
      [`X-Signature: ${mac(key, `${TIME}${BODY}`, 'base64')}\nX-Timestamp: ${TIME}`, 'time+body', 'text', 'base64'],
    ]
    for (const [headers, text, use] of cases) {
      const found = await verdict({ headers, secret: key })
      expect(found.request.format.id).toBe(WEBHOOK_FORMAT_IDS.OTHER)
      expect([headers, found.received]).toMatchObject([headers, { text, key: use, changes: [] }])
      expect(found.expected).toBe('')
    }
  })
})

describe('what is missing', () => {
  test('is named', async () => {
    const gaps = [
      await answer({ body: '', secret: '' }),
      await answer({ headers: 'content-type: application/json' }),
      await answer({ headers: stripe(BODY), body: '' }),
      await answer({ headers: stripe(BODY), secret: ' ' }),
      await answer({ headers: 'svix-signature: v1,abc', secret: SECRET }),
      await answer({ asked: WEBHOOK_FORMAT_IDS.STRIPE }),
      await answer({ body: 'x'.repeat(WEBHOOK_BODY_LIMIT + 1) }),
    ]
    expect(gaps.map(({ gap, missing }) => [gap, missing])).toEqual([
      ['everything', []],
      ['signature', []],
      ['body', []],
      ['secret', []],
      ['parts', ['svix-timestamp', 'svix-id']],
      ['parts', ['Stripe-Signature']],
      ['long', []],
    ])
  })

  test('a format without a time needs no header', async () => {
    const found = await verdict({ asked: WEBHOOK_FORMAT_IDS.GITHUB, secret: 'key' })
    expect([found.header, found.received]).toEqual([`sha256=${mac('key', BODY)}`, null])
  })
})

describe('a signed test request', () => {
  const random = '0123456789abcdef'.repeat(4)

  test('passes the check again in every format', async () => {
    const mailgun = '{"event-data":{"event":"opened"}}'
    for (const format of WEBHOOK_FORMATS) {
      const body = format.id === WEBHOOK_FORMAT_IDS.MAILGUN ? mailgun : BODY
      const made = await webhookTestOf({ format, secret: SECRET, body, now: NOW, random })
      if (format.id === WEBHOOK_FORMAT_IDS.OTHER) {
        expect(made).toBeNull()
        continue
      }
      const headers = made.headers.map(({ name, value }: Record<string, string>) => `${name}: ${value}`)
      const found = await verdict({ headers: headers.join('\n'), body: made.body })
      expect([format.id, found.request.format.id]).toEqual([format.id, format.id])
      const age = found.request.time ? 0 : null
      expect([format.id, found.received?.changes, found.age]).toEqual([format.id, [], age])
    }
  })

  test('keeps the secret out of the command and every quote in the body', async () => {
    const [format] = WEBHOOK_FORMATS
    const made = await webhookTestOf({
      format,
      secret: SECRET,
      body: `{"name":"Ada's"}`,
      now: NOW,
      random,
    })
    const command = webhookTestCommand(made, 'http://localhost:3000/webhooks')
    expect(command).not.toContain(SECRET)
    const printed = Bun.spawnSync(['sh', '-c', command.replace('curl', "printf '%s\\n'")])
    expect(printed.stdout.toString().trim().split('\n').at(-1)).toBe(`{"name":"Ada's"}`)
  })
})

describe('what the page says', () => {
  const random = '0123456789abcdef'.repeat(4)

  test('each example shows what its label promises', async () => {
    const stripeFormat = WEBHOOK_FORMATS.find(
      ({ id }: Record<string, string>) => id === WEBHOOK_FORMAT_IDS.STRIPE,
    )
    const said: Record<string, string[][]> = {}
    for (const example of SITE_TOOL_WEBHOOK_EXAMPLES) {
      const texts = await webhookExampleOf(example, stripeFormat, NOW, random)
      const found = await verdict(texts)
      said[example.id] = [
        webhookHeaderFindings(found).map(({ id }: Record<string, string>) => id),
        webhookOwnFindings(found).map(({ id }: Record<string, string>) => id),
      ]
      expect(webhookRows(found).map(({ id }: Record<string, string>) => id)).toEqual([
        'format',
        'time',
        'text',
        'expected',
      ])
    }
    expect(said).toEqual({
      right: [['right'], []],
      parsed: [['mismatch', 'change-indented'], []],
      key: [['right'], ['key-text']],
    })
  })

  test('every slip has a title and a line with nothing left open', async () => {
    const found = [
      await verdict({ headers: stripe(BODY), body: `${BODY} ` }),
      await verdict({ headers: stripe(BODY), secret: 'sk_live_1' }),
      await verdict({ headers: standard(BODY), secret: `"${PREFIX}not it"` }),
      await verdict({ headers: standard(BODY), own: mac(SECRET, BODY) }),
      await verdict({ headers: stripe(BODY), now: NOW + 3_600_000 }),
      await verdict({ headers: stripe(BODY), now: NOW - 3_600_000 }),
      await verdict({ headers: 'X-Hub-Signature: sha1=abc', secret: 'key' }),
      await verdict({ headers: 'X-Hub-Signature-256: sha256=abc', secret: 'key' }),
      await verdict({ headers: `X-Other-Signature: ${mac('key', BODY)}`, secret: 'key' }),
    ].flatMap((entry) => [...webhookHeaderFindings(entry), ...webhookOwnFindings(entry)])
    expect(found.map(({ id }) => id)).toEqual([
      'mismatch',
      'change-trimmed',
      'secret-api-key',
      'secret-not-base64',
      'secret-quotes',
      'right',
      'key-text',
      'text',
      'right',
      'old',
      'right',
      'ahead',
      'old-header',
      'cut',
      'found',
    ])
    for (const { title, line } of found) {
      expect(title.length).toBeGreaterThan(5)
      expect(`${title} ${line}`).not.toMatch(/undefined|\{|\}|\u2014/)
    }
  })

  test('the lines for the raw body are those of the quickstarts', async () => {
    const folder = join(import.meta.dir, 'docs/stacks')
    const goHandler = await Bun.file(join(import.meta.dir, 'docs/go-webhook.go')).text()
    for (const { guides, code } of WEBHOOK_RAW_BODIES) {
      for (const slug of guides) {
        const files = [...new Bun.Glob(`${slug}-*`).scanSync(folder)]
        const texts = await Promise.all(files.map((file) => Bun.file(join(folder, file)).text()))
        const held = slug === 'go' ? goHandler : texts.join('\n')
        expect([slug, held.includes(code)]).toEqual([slug, true])
      }
    }
  })

  test('the tables are whole and every link of them is known', () => {
    const head = webhookFormatsHead()
    for (const row of webhookFormatsRows()) {
      expect(row).toHaveLength(head.length)
      expect(row.every((cell: string) => cell.length > 0)).toBe(true)
    }
    const tags = webhookRawRows().flatMap(([names = '']: string[]) =>
      [...names.matchAll(/<([a-zA-Z0-9]+)>/g)].map(([, tag = '']) => tag),
    )
    expect(tags.length).toBeGreaterThan(20)
    expect(tags.filter((tag: string) => !DOCS_LINKS[tag])).toEqual([])
  })

  test('the copy keeps the shape of a tool page', () => {
    const { steps, questions, more } = SITE_TOOL_WEBHOOK_SIGNATURE_CHECKER_COPY
    expect(steps).toHaveLength(4)
    for (const { q, a } of questions()) {
      const words = a.split(/\s+/).length
      expect([q, words >= 30 && words <= 90]).toEqual([q, true])
    }
    expect(more().every(({ to, title, lede }: Record<string, string>) => to && title && lede)).toBe(true)
  })
})

describe('the limits', () => {
  test('the five minutes are those of the SDK', () => {
    expect(WEBHOOK_TOLERANCE_S).toBe(OPENSEND_SIGNATURE_TOLERANCE_S)
  })

  test('long and hostile text ends in time', async () => {
    const started = performance.now()
    for (const text of [
      ' '.repeat(WEBHOOK_HEADERS_LIMIT),
      `'a':"`.repeat(WEBHOOK_HEADERS_LIMIT / 5),
      `-H '`.repeat(WEBHOOK_HEADERS_LIMIT / 4),
      'a-b:'.repeat(WEBHOOK_HEADERS_LIMIT / 4),
      't='.repeat(WEBHOOK_HEADERS_LIMIT / 2),
      `x-signature: ${'a'.repeat(WEBHOOK_HEADERS_LIMIT - 20)}`,
    ]) {
      webhookHeadersOf(text)
      await answer({ headers: text })
    }
    for (const text of [
      '['.repeat(WEBHOOK_BODY_LIMIT),
      `${'['.repeat(WEBHOOK_BODY_LIMIT / 2)}${']'.repeat(WEBHOOK_BODY_LIMIT / 2)}`,
      `"${'\\'.repeat(WEBHOOK_BODY_LIMIT - 2)}"`,
      `["${'é'.repeat(WEBHOOK_BODY_LIMIT - 4)}"]`,
    ]) {
      webhookBodiesOf(text)
    }
    expect(performance.now() - started).toBeLessThan(4_000)
  })

  test('the longest body is answered', async () => {
    const long = JSON.stringify({ text: 'a'.repeat(WEBHOOK_BODY_LIMIT - 20) })
    const started = performance.now()
    const found = await verdict({ headers: stripe(`${long}\n`), body: long })
    expect(found.received?.changes).toEqual(['line'])
    expect(performance.now() - started).toBeLessThan(4_000)
  })
})
