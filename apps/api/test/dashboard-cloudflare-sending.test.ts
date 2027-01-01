import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { FAKE_CLOUDFLARE_ACCOUNT } from '#api/constants/fake-cloudflare-email'
import { fillPath } from '#api/constants/paths'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { fakeInboundBytes } from '#api/testing/fake-inbound-files'
import { API, cloudflareWorld, ENV, HOUR, letter, MINUTE, ORIGIN, STORES, SUB, WORKSPACE, ZONE } from '#api-test/cloudflare-world'

const SEND = `POST accounts/${FAKE_CLOUDFLARE_ACCOUNT}/email/sending/send`
const UNTRACKED = { opens: false, clicks: false }
const LIMITS = `GET accounts/${FAKE_CLOUDFLARE_ACCOUNT}/email/sending/limits`
const rowOf = (world: ReturnType<typeof cloudflareWorld>, id: string) => world.store.get('emails', WORKSPACE, id)

describe.each(Object.keys(STORES))('sending through Cloudflare on the %s store', (kind) => {
  test('hands an email over whole, in one request, as Cloudflare asks for it', async () => {
    const { api, call, domainAdded, store } = cloudflareWorld(kind)
    await domainAdded()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: `Acme <hello@${SUB}>`,
      to: ['ada@example.com', 'grace@example.com'],
      cc: 'linus@example.com',
      bcc: 'audit@example.com',
      replyTo: 'support@acme.test',
      subject: 'Your receipt',
      text: 'Thanks',
      html: '<p>Thanks</p>',
      headers: { 'X-Order': '42', 'List-Id': 'receipts.acme.test' },
      attachments: [
        { filename: 'receipt.txt', content: btoa('10 EUR'), contentType: 'text/plain' },
        { filename: 'logo.png', content: btoa('png'), contentType: 'image/png', contentId: 'logo' },
      ],
    })
    expect(sent.status).toBe(200)
    expect(sent.body.status).toBe('queued')
    expect(api.made(SEND)).toHaveLength(1)
    const [handed] = api.state.sends
    expect(handed!.body).toEqual({
      from: { address: `hello@${SUB}`, name: 'Acme' },
      to: [{ address: 'ada@example.com' }, { address: 'grace@example.com' }],
      cc: [{ address: 'linus@example.com' }],
      bcc: [{ address: 'audit@example.com' }],
      reply_to: { address: 'support@acme.test' },
      subject: 'Your receipt',
      text: 'Thanks',
      html: expect.stringMatching(
        /^<p>Thanks<\/p><img src="https:\/\/api\.opensend\.test\/v1\/opens\/[^"]+"[^>]*>$/,
      ),
      headers: { 'X-Order': '42', 'List-Id': 'receipts.acme.test' },
      attachments: [
        { filename: 'receipt.txt', type: 'text/plain', content: btoa('10 EUR'), disposition: 'attachment' },
        { filename: 'logo.png', type: 'image/png', content: btoa('png'), disposition: 'inline', content_id: 'logo' },
      ],
    })
    expect((await store.get('emails', WORKSPACE, sent.body.id))!.providerId).toBe(handed!.messageId)
  })

  test('leaves an email as it was written where nobody outside can open the address of the server', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind, {
      env: { ...ENV, API_URL: 'http://192.168.1.5:3000' },
    })
    const { id } = await domainAdded()
    await call('PATCH', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }), { openTracking: true, clickTracking: true })
    await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, html: '<a href="https://acme.test/x">Open</a>' })
    expect(api.state.sends[0]!.body.html).toBe('<a href="https://acme.test/x">Open</a>')
  })

  test('says which header Cloudflare does not take before anything leaves', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, headers: { 'Return-Receipt-To': 'me@acme.test' } })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('does not take the header Return-Receipt-To')
    expect(refused.body.error.message).toContain('start with X-')
    expect(api.made(SEND)).toHaveLength(0)
  })

  test('keeps the thread of a long conversation within what a header may hold', async () => {
    const { api, call, domainAdded, ports, store } = cloudflareWorld(kind)
    await domainAdded()
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const email = { ...(await store.get('emails', WORKSPACE, sent.body.id))!, id: 'em_longer' }
    const ids = Array.from({ length: 90 }, (_, index) => `<message-number-${index}@example.net>`)
    const headers = { References: ids.join(' '), 'In-Reply-To': ids.at(-1)! }
    expect(await ports.deliver!({ email, headers, files: [], bulk: false } as any, UNTRACKED)).toMatchObject({ accepted: true })
    const { References: references, 'In-Reply-To': answered } = api.state.sends[1]!.body.headers as Record<string, string>
    expect(answered).toBe(ids.at(-1)!)
    expect(new TextEncoder().encode(references).byteLength).toBeLessThanOrEqual(2_048)
    expect(references!.startsWith(ids[0]!)).toBe(true)
    expect(references!.endsWith(ids.at(-1)!)).toBe(true)
  })

  test('takes what Cloudflare says at once as the last word when it reports nothing later', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind, { env: { ...ENV, API_URL: 'http://localhost:3000' } })
    await domainAdded()
    api.state.local = ['ada@example.com']
    api.state.dead = ['gone@example.com']
    const to = async (given: string[]) => (await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: given })).body.status
    expect(await to(['ada@example.com'])).toBe('delivered')
    expect(await to(['gone@example.com'])).toBe('bounced')
    expect(await to(['ada@example.com', 'gone@example.com'])).toBe('sent')
    expect(await to(['later@example.com'])).toBe('sent')
  })

  test('gives the reason of a refusal in words a person can act on, and stores nothing', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    const before = (await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total
    const refusals: [number, number, string][] = [
      [403, 10105, 'needs the Workers Paid plan'],
      [403, 10203, 'has stopped the sending of this domain'],
      [403, 10207, 'suspended the sending of this account'],
      [403, 10208, 'sends only to addresses verified there'],
      [403, 10102, 'lacks a permission at Cloudflare: Email Sending: Edit'],
      [401, 10101, 'Check that it is whole, still active there and holds Email Sending: Edit'],
      [400, 10200, '25 MB at most'],
    ]
    for (const [status, code, said] of refusals) {
      api.state.faults.push({ status, code })
      const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
      expect(refused.status).toBe(422)
      expect(refused.body.error.code).toBe('send_refused')
      expect(refused.body.error.message).toContain(said)
    }
    api.state.faults.push({ status: 400, code: 10001, message: 'subject is too odd' })
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).body.error.message).toContain('Cloudflare answered: subject is too odd')
    api.state.senders.length = 0
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).body.error.message).toContain('Verify the domain here again')
    expect((await call('GET', API_PATHS.DASHBOARD_EMAILS)).body.total).toBe(before)
  })

  test('reads a refusal that names its reason in a word and carries no number', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    const words: [number, string, string][] = [
      [403, 'authentication.not_entitled', 'needs the Workers Paid plan'],
      [403, 'email.sending_disabled', 'has stopped the sending of this domain'],
      [403, 'email.account_suspended', 'suspended the sending of this account'],
      [403, 'email.recipient_plan_restricted', 'sends only to addresses verified there'],
      [403, 'email.sender_not_configured', 'Verify the domain here again'],
      [403, 'authentication.forbidden', 'lacks a permission at Cloudflare: Email Sending: Edit'],
      [400, 'email.too_big', '25 MB at most'],
      [400, 'email.invalid', 'does not take this email as it is written'],
      [400, 'invalid_request_schema', 'does not take this email as it is written'],
    ]
    for (const [status, word, said] of words) {
      api.state.faults.push({ status, code: null, message: `email.sending.error.${word}` })
      const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
      expect(refused.status).toBe(422)
      expect(refused.body.error.message).toContain(said)
      expect(refused.body.error.message).not.toContain('email.sending.error')
    }
    for (const code of [10001, 10202]) {
      const word = code === 10001 ? 'invalid_request_schema' : 'email.invalid'
      api.state.faults.push({ status: 400, code, message: `email.sending.error.${word}` })
      expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).body.error.message).toContain('does not take this email as it is written')
    }
  })

  test('waits for a domain that is not ready and a limit that is reached when only the word says so', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store } = world
    await domainAdded()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    clock.now += HOUR + 1
    api.state.faults.push(
      { status: 409, code: null, message: 'email.sending.error.email.sending_not_ready' },
      { status: 429, code: null, message: 'email.sending.error.throttled' },
    )
    for (const sent of [0, 0, 1]) {
      await handOverHeldEmails(store, ports)
      expect(api.state.sends).toHaveLength(sent)
      clock.now += 10 * MINUTE
    }
    expect((await rowOf(world, made.body.id))!.status).not.toBe('failed')

    api.state.faults.push({ status: 400, code: null, message: 'email.sending.error.email.recipient_suppressed' })
    const listed = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(listed.status).toBe(200)
    expect(listed.body.status).toBe('failed')
  })

  test('says a domain that was never taken to Cloudflare has to be verified first', async () => {
    const { call } = cloudflareWorld(kind)
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: 'hello@mail.example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Verify the domain first')
  })

  test('waits out a sending limit instead of asking again, and says nothing was sent', async () => {
    const { api, call, clock, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    api.state.faults.push({ status: 429, code: 10004, retryAfter: 120 })
    const limited = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(limited.status).toBe(503)
    expect(limited.body.error.code).toBe('platform_unreachable')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(503)
    expect(api.made(SEND)).toHaveLength(1)
    clock.now += 121_000
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect(api.made(SEND)).toHaveLength(2)
  })

  test('keeps the last of the requests Cloudflare takes for email that cannot wait', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, cloudflare, domainAdded, ports, store } = world
    await domainAdded()
    const held = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      ...letter,
      scheduledAt: new Date(clock.now + MINUTE).toISOString(),
    })
    clock.now += MINUTE + 1
    const asked = { method: 'GET', path: '/client/v4/zones', needs: 'Zone: Read' }
    while (api.state.asked.length < 900) await cloudflare!.ask(asked as any)
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(0)
    expect((await rowOf(world, held.body.id))!.status).toBe('queued')
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    expect(api.state.sends).toHaveLength(1)
    clock.now += 2 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
    clock.now += 4 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(2)
    expect((await rowOf(world, held.body.id))!.providerId).toBe(api.state.sends[1]!.messageId)
  })

  test('stops by itself before Cloudflare would block the account, and keeps the last requests for its own letters', async () => {
    const { api, call, clock, cloudflare, domainAdded, ports } = cloudflareWorld(kind, {
      env: { ...ENV, MAIL_FROM: `Acme <no-reply@${SUB}>` },
    })
    await domainAdded()
    api.state.senders.forEach((sender) => {
      sender.enabled = true
    })
    const asked = { method: 'GET', path: '/client/v4/zones', needs: 'Zone: Read', mail: true }
    while (api.state.asked.length < 1_150) await cloudflare!.ask(asked as any)
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(503)
    expect(refused.body.error.code).toBe('platform_unreachable')
    expect(refused.body.error.message).toContain('1,200 requests in five minutes')
    expect(api.made(SEND)).toHaveLength(0)
    const code = { to: 'ada@example.com', subject: 'Your code', text: '123456' }
    expect(await ports.mail!(code as any)).toMatchObject({ accepted: true })
    while (api.state.asked.length < 1_190) await cloudflare!.ask(asked as any)
    expect(await ports.mail!(code as any)).toMatchObject({ accepted: false })
    expect(api.state.shutUntil).toBe(0)
    clock.now += 5 * MINUTE + 10_000
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('leaves the last requests to mail, so that nobody who checks a domain again and again stops it', async () => {
    const { api, call, clock, domainAdded, verified } = cloudflareWorld(kind)
    const { id } = await domainAdded()
    const checks = async () => {
      const answers = []
      while (answers.at(-1) !== 503) {
        answers.push((await call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }))).status)
      }
      return answers
    }
    expect((await checks()).length).toBeGreaterThan(10)
    expect(api.state.asked.length).toBe(900)
    for (const path of [fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }), API_PATHS.DASHBOARD_SUPPRESSIONS]) {
      const { status, body } = await call(path === API_PATHS.DASHBOARD_SUPPRESSIONS ? 'GET' : 'POST', path)
      expect(status).toBe(503)
      expect(body.error).toMatchObject({
        code: 'platform_unreachable',
        message: 'The sending platform takes no more requests right now. It is safe to try again in a few minutes. Cloudflare takes 1,200 requests in five minutes, and each email is one.',
      })
    }
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
    clock.now += 5 * MINUTE + 10_000
    expect((await verified(id)).status).toBe('verified')
  })

  test('says why nothing leaves once Cloudflare takes no more requests, and goes on when it does', async () => {
    const { api, call, clock, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    api.state.asked = Array.from({ length: 1_200 }, () => clock.now)
    const refused = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(refused.status).toBe(503)
    expect(refused.body.error.message).toContain('1,200 requests in five minutes')
    const before = api.made(SEND).length
    expect(before).toBe(1)
    clock.now += 4 * MINUTE
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(503)
    expect(api.made(SEND)).toHaveLength(before)
    clock.now += MINUTE + 1_000
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('says to try later while Cloudflare is still setting the domain up', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    api.state.faults.push({ status: 409, code: 10206 })
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(503)
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)).status).toBe(200)
  })

  test('says that it is not certain of an email Cloudflare did not answer for, and learns of it from the first report', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, domainAdded, told } = world
    await domainAdded()
    const send = () => call('POST', API_PATHS.DASHBOARD_EMAILS, letter, { 'Idempotency-Key': 'order-1' })
    api.state.faults.push({ status: 0, code: 0, lost: true })
    const unsure = await send()
    expect(unsure.status).toBe(409)
    expect(unsure.body.error.code).toBe('send_unsure')
    expect(api.made(LIMITS).length).toBeGreaterThan(0)
    expect(world.waits).toContain(20_000)
    const { messageId } = api.state.sends[0]!
    expect(await told('delivered', { messageId, recipient: 'ada@example.com', subject: 'Hi' })).toEqual({ acked: 0, retried: 1 })
    const sent = await send()
    expect(sent.status).toBe(200)
    expect(api.made(SEND)).toHaveLength(1)
    expect((await rowOf(world, sent.body.id))!.providerId).toBe(messageId)
    await api.pump()
    expect((await rowOf(world, sent.body.id))!.status).toBe('delivered')
    expect((await send()).body.id).toBe(sent.body.id)
    expect(api.made(SEND)).toHaveLength(1)
  })

  test('answers for an email Cloudflare did not answer for as soon as its report is in', async () => {
    let reported = async (): Promise<void> => {}
    const world = cloudflareWorld(kind, { wait: (ms) => (ms === 20_000 ? reported() : Promise.resolve()) })
    const { api, call, domainAdded, told } = world
    await domainAdded()
    reported = async () => {
      const { messageId } = api.state.sends[0]!
      expect(await told('delivered', { messageId, recipient: 'ada@example.com', subject: 'Hi' })).toEqual({ acked: 0, retried: 1 })
    }
    api.state.faults.push({ status: 0, code: 0, lost: true })
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    expect(sent.status).toBe(200)
    expect((await rowOf(world, sent.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)
    expect(api.made(SEND)).toHaveLength(1)
  })

  test('tries a held email Cloudflare never took three times, ten minutes apart, and then gives it up in words', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store } = world
    await domainAdded()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    clock.now += HOUR + 1
    api.state.faults.push(...Array.from({ length: 5 }, () => ({ status: 0, code: 0, untaken: true })))
    const tried: number[] = []
    for (let minute = 0; minute < 45; minute += 1) {
      const before = api.made(SEND).length
      await handOverHeldEmails(store, ports)
      if (api.made(SEND).length > before) tried.push(minute)
      clock.now += MINUTE + 1
    }
    expect(tried).toHaveLength(3)
    for (const [index, at] of tried.slice(1).entries()) expect(at - tried[index]!).toBeGreaterThanOrEqual(10)
    expect(api.state.sends).toHaveLength(0)
    const row = (await rowOf(world, made.body.id))!
    expect(row.status).toBe('failed')
    expect(row.events.at(-1)!.detail).toBe('The sending service did not answer, so it is not certain that it took this email.')
  })

  test('sends a held email that Cloudflare did not take the first time, once', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store, told } = world
    await domainAdded()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    clock.now += HOUR + 1
    api.state.faults.push({ status: 0, code: 0, untaken: true })
    for (let minute = 0; minute < 40; minute += 1) {
      await handOverHeldEmails(store, ports)
      clock.now += MINUTE + 1
    }
    expect(api.made(SEND)).toHaveLength(2)
    expect(api.state.sends).toHaveLength(1)
    const { messageId } = api.state.sends[0]!
    expect(await told('delivered', { messageId, recipient: 'ada@example.com', subject: 'Hi' })).toEqual({ acked: 1, retried: 0 })
    expect(await rowOf(world, made.body.id)).toMatchObject({ status: 'delivered', providerId: messageId })
  })

  test('sends a held email once when Cloudflare was away at its time, whether it took the first try or not', async () => {
    for (const fault of [{ lost: true }, { untaken: true }]) {
      const world = cloudflareWorld(kind)
      const { api, call, clock, domainAdded, ports, store, told } = world
      await domainAdded()
      const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
      clock.now += HOUR + 1
      api.state.faults.push({ status: 0, code: 0, ...fault })
      api.state.silent = ['sending/limits']
      let isTold = false
      for (let minute = 0; minute < 60; minute += 1) {
        if (minute === 5) api.state.silent = []
        await handOverHeldEmails(store, ports)
        clock.now += MINUTE + 1
        const [taken] = api.state.sends
        if (minute < 7 || !taken || isTold) continue
        await told('delivered', { messageId: taken.messageId, recipient: 'ada@example.com', subject: 'Hi' })
        isTold = true
      }
      await api.pump()
      expect(api.state.sends).toHaveLength(1)
      expect(await rowOf(world, made.body.id)).toMatchObject({ status: 'delivered', providerId: api.state.sends[0]!.messageId })
    }
  })

  test('sends a batch one email at a time, and says which ones were refused', async () => {
    const { api, call, domainAdded } = cloudflareWorld(kind)
    await domainAdded()
    const emails = [letter, { ...letter, headers: { 'Return-Receipt-To': 'me@acme.test' } }, { ...letter, to: 'grace@example.com' }]
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(sent.status).toBe(200)
    expect(sent.body).toMatchObject({ object: 'list', sent: 2, failed: 1 })
    expect(sent.body.data.map((item: any) => [item.index, item.status, item.error?.code ?? null])).toEqual([
      [0, 'queued', null],
      [1, null, 'send_refused'],
      [2, 'queued', null],
    ])
    expect(sent.body.data[1].error.message).toContain('Return-Receipt-To')
    expect(api.state.sends).toHaveLength(2)
    const again = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(again.body).toEqual(sent.body)
    expect(api.state.sends).toHaveLength(2)
  })

  test('fetches a file given by address and carries it in the email, and refuses one it cannot fetch', async () => {
    const { api, call, domainAdded, links } = cloudflareWorld(kind)
    await domainAdded()
    links.hold('https://files.acme.test/report.pdf', fakeInboundBytes(1_000))
    const attached = (path: string) => ({ ...letter, attachments: [{ filename: 'report.pdf', path }] })
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, attached('https://files.acme.test/report.pdf'))).status).toBe(200)
    const [file] = api.state.sends[0]!.body.attachments as { type: string; content: string }[]
    expect(file!.type).toBe('application/pdf')
    expect(atob(file!.content)).toHaveLength(1_000)
    const lost = await call('POST', API_PATHS.DASHBOARD_EMAILS, attached('https://files.acme.test/gone.pdf'))
    expect(lost.status).toBe(422)
    expect(lost.body.error.message).toContain('could not be fetched')
    links.hold('https://files.acme.test/huge.zip', fakeInboundBytes(19_660_801))
    const huge = await call('POST', API_PATHS.DASHBOARD_EMAILS, attached('https://files.acme.test/huge.zip'))
    expect(huge.status).toBe(422)
    expect(huge.body.error.message).toContain('larger than an email may carry')
    expect(api.state.sends).toHaveLength(1)
  })

  test('gives a file the type its name says when none was given, also in a scheduled email', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store } = world
    await domainAdded()
    const content = btoa('hello')
    const attachments = [
      { filename: 'invoice.pdf', content },
      { filename: 'Report.XLSX', content },
      { filename: 'notes', content },
      { filename: 'archive.unheardof', content },
      { filename: 'page.pdf', content, contentType: 'text/plain' },
    ]
    const types = (index: number) => (api.state.sends[index]!.body.attachments as { type: string }[]).map(({ type }) => type)
    const wanted = ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/octet-stream', 'application/octet-stream', 'text/plain']
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, attachments })).status).toBe(200)
    expect(types(0)).toEqual(wanted)
    const scheduledAt = new Date(clock.now + 10 * MINUTE).toISOString()
    expect((await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, attachments, scheduledAt })).status).toBe(200)
    clock.now += 11 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(types(1)).toEqual(wanted)
  })

  test('holds a scheduled email here until its time, moves it, cancels it, and waits while Cloudflare is at its limit', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store } = world
    await domainAdded()
    const at = (ahead: number) => new Date(clock.now + ahead).toISOString()
    const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: at(HOUR) })
    expect(made.body.status).toBe('scheduled')
    expect(api.state.sends).toHaveLength(0)
    expect((await call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: made.body.id }), { scheduledAt: at(2 * HOUR) })).status).toBe(200)
    clock.now += HOUR + 1
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    clock.now += HOUR + 1
    api.state.faults.push({ status: 429, code: 10004, retryAfter: 60 })
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(0)
    expect((await rowOf(world, made.body.id))!.status).toBe('queued')
    clock.now += 600_000
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
    expect((await rowOf(world, made.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)

    const second = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: at(HOUR) })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: second.body.id }))).body.status).toBe('canceled')
    clock.now += HOUR + 1
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
  })

  test('keeps a scheduled email while the account may not send, and gives the reason after a day', async () => {
    const world = cloudflareWorld(kind)
    const { api, call, clock, domainAdded, ports, store } = world
    await domainAdded()
    const scheduled = async () => {
      const made = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
      clock.now += HOUR + 1
      return made.body.id as string
    }
    const first = await scheduled()
    for (const code of [10105, 10102, 10204]) {
      api.state.faults.push({ status: 403, code })
      await handOverHeldEmails(store, ports)
      expect((await rowOf(world, first))!.status).toBe('queued')
      clock.now += 2 * MINUTE
    }
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)

    const second = await scheduled()
    api.state.faults.push({ status: 403, code: 10207 }, { status: 403, code: 10207 })
    await handOverHeldEmails(store, ports)
    clock.now += 24 * HOUR
    await handOverHeldEmails(store, ports)
    const failed = (await rowOf(world, second))!
    expect(failed.status).toBe('failed')
    expect(failed.events.at(-1)!.detail).toContain('suspended the sending of this account')
    expect(api.state.sends).toHaveLength(1)
  })

  test('sends no broadcast and no other marketing email, and says why', async () => {
    const { api, call, clock, domainAdded, ports, store } = cloudflareWorld(kind)
    await domainAdded()
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'reader@example.com', audienceIds: [audience.body.id] })
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, text: 'Hi' })
    expect(draft.status).toBe(200)
    const refused = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(refused.status).toBe(409)
    expect(refused.body.error).toMatchObject({ code: 'broadcasts_off', message: expect.stringContaining('carries transactional email only') })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body.status).toBe('draft')
    const tried = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_TEST, { id: draft.body.id }), { to: 'me@acme.test' })
    expect(tried.status).toBe(200)
    expect(api.state.sends.splice(0).map(({ body }) => body)).toMatchObject([{ to: [{ address: 'me@acme.test' }], subject: '[Test] News' }])

    const row = await store.get('broadcasts', WORKSPACE, draft.body.id)
    await store.replace('broadcasts', { ...row!, status: 'scheduled', scheduledAt: clock.now - 1, dueAt: clock.now - 1 } as any)
    await advanceDueBroadcasts(store, ports)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body).toMatchObject({
      status: 'scheduled',
      pausedReason: 'service',
      pausedDetail: expect.stringContaining('carries transactional email only'),
    })
    expect(api.state.sends).toHaveLength(0)

    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
    const email = { ...(await store.get('emails', WORKSPACE, sent.body.id))!, id: 'em_marketing' }
    const marketing = await ports.deliver!({ email, headers: {}, files: [], bulk: true } as any, UNTRACKED)
    expect(marketing).toMatchObject({ accepted: false, detail: expect.stringContaining('transactional email only') })
    expect(api.state.sends).toHaveLength(1)
  })

  test('publishes an automation only once it says that its emails are transactional, and sends them then', async () => {
    const { api, call, clock, domainAdded, ports, store } = cloudflareWorld(kind)
    await domainAdded()
    for (const email of ['reader@example.com', 'grace@example.com']) await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email })
    const step = { id: 'receipt', kind: 'send_email', from: `shop@${SUB}`, subject: 'Your receipt', html: '<p>Thanks</p>' }
    const made = async (more: Record<string, unknown> = {}) => {
      const { body } = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Receipt', trigger: { kind: 'event', event: 'order.paid' }, steps: [step], ...more })
      return { id: body.id as string, publish: () => call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: body.id })) }
    }
    const marketing = await made()
    const refused = await marketing.publish()
    expect(refused.status).toBe(422)
    expect(refused.body.error).toMatchObject({ code: 'automation_incomplete', message: expect.stringContaining('Step receipt: Cloudflare Email carries transactional email only') })
    expect(refused.body.error.message).toContain('turn off the setting that respects unsubscribes')
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: marketing.id }))).body.status).toBe('draft')

    const tried = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_TEST, { id: marketing.id }), { email: 'reader@example.com' })
    expect(tried.body).toMatchObject({ status: 'completed', test: true })
    expect(api.state.sends.splice(0)).toHaveLength(1)

    const farewell = await made({ trigger: { kind: 'event', event: 'contact.unsubscribed' } })
    expect((await farewell.publish()).body.status).toBe('active')
    const toTheTeam = await made({ steps: [{ ...step, to: 'team@acme.test' }] })
    expect((await toTheTeam.publish()).body.status).toBe('active')

    await call('PATCH', fillPath(API_PATHS.DASHBOARD_AUTOMATION, { id: marketing.id }), { settings: { respectUnsubscribes: false } })
    expect((await marketing.publish()).body.status).toBe('active')
    const run = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, { id: marketing.id }), { email: 'reader@example.com' })
    expect(run.body.status).toBe('completed')
    expect(api.state.sends.map(({ body }) => body)).toMatchObject([{ to: [{ address: 'reader@example.com' }], subject: 'Your receipt' }])

    api.state.faults.push({ status: 403, code: 10203 })
    const stopped = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, { id: marketing.id }), { email: 'grace@example.com' })
    expect(stopped.body.status).toBe('running')
    clock.now += 5 * MINUTE + 1
    await advanceAutomations(store, ports)
    expect(api.state.sends).toHaveLength(2)
  })

  test('sends the mail of the server itself, marked as written by a program, and makes nothing of what is reported on it', async () => {
    const env = { ...ENV, MAIL_FROM: `Acme <no-reply@${SUB}>`, SUPPORT_EMAIL: 'help@acme.test' }
    const { api, cloudflare, domainAdded, store, told } = cloudflareWorld(kind, { env })
    const mail = cloudflareEmailPortsOf(cloudflare!, env, store, async () => ({ bytes: null }) as any).mail!
    const code = { to: 'ada@example.com', subject: 'Your code', text: '123456' }
    expect(await mail(code)).toMatchObject({ accepted: false, detail: expect.stringContaining('Verify the domain first') })
    await domainAdded()
    expect(await mail(code)).toMatchObject({ accepted: true })
    const { body, messageId } = api.state.sends[0]!
    expect(body).toEqual({
      from: { address: `no-reply@${SUB}`, name: 'Acme' },
      to: [{ address: 'ada@example.com' }],
      reply_to: { address: 'help@acme.test' },
      subject: 'Your code',
      text: '123456',
      headers: { 'Auto-Submitted': 'auto-generated' },
    })
    expect(await told('delivered', { messageId, sender: `no-reply@${SUB}`, recipient: 'ada@example.com' })).toEqual({ acked: 1, retried: 0 })
  })
})

describe.each(Object.keys(STORES))('what Cloudflare reports of an email on the %s store', (kind) => {
  const sentOne = async (more: Record<string, unknown> = {}) => {
    const world = cloudflareWorld(kind)
    await world.domainAdded()
    await world.call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.sent', 'email.delivered', 'email.delayed', 'email.bounced', 'email.complained', 'email.failed', 'suppression.added'] })
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, ...more })
    return { ...world, id: sent.body.id as string, messageId: world.api.state.sends.at(-1)!.messageId, row: () => rowOf(world, sent.body.id) }
  }
  const toldOf = (outbox: { body: any }[]) => outbox.map(({ body }) => body.type)

  test('moves the email through the Worker and the queue, once, and tells the workspace', async () => {
    const { api, messageId, outbox, row, told, clock } = await sentOne()
    const about = { messageId, recipient: 'ada@example.com', subject: 'Hi' }
    clock.now += 1_000
    await told('deferred', { ...about, delivery: { status: 'deferred', smtpResponse: '451 4.7.1 try later' } })
    expect(await row()).toMatchObject({ status: 'delayed' })
    expect((await row())!.events.at(-1)!.detail).toBe('451 4.7.1 try later')
    clock.now += 1_000
    await told('delivered', { ...about, eventId: 'evt_1', delivery: { status: 'delivered', smtpResponse: '250 2.0.0 OK' } })
    expect(await row()).toMatchObject({ status: 'delivered' })
    const events = (await row())!.events.length
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.delayed', 'email.delivered'])
    await told('delivered', { ...about, eventId: 'evt_1', delivery: { status: 'delivered', smtpResponse: '250 2.0.0 OK' } })
    expect((await row())!.events).toHaveLength(events)
    expect(outbox).toHaveLength(3)
    expect(api.state.queues[0]!.messages).toHaveLength(0)
  })

  test('reads a hard bounce with its reason, and waits for the address to stand on the list before it says so', async () => {
    const { api, clock, messageId, outbox, row, told } = await sentOne()
    const about = { messageId, recipient: 'ada@example.com', subject: 'Hi', bounce: { type: 'hard', classification: 'invalid_recipient', reason: '550 5.1.1 no such user' } }
    expect(await told('bounced', about)).toEqual({ acked: 0, retried: 1 })
    expect(await row()).toMatchObject({ status: 'bounced' })
    expect((await row())!.events.at(-1)!.detail).toBe('550 5.1.1 no such user')
    expect(api.state.queues[0]!.messages[0]!.delaySeconds).toBe(30)
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.bounced'])
    api.state.suppressions.push({ id: 'supp_1', accountId: FAKE_CLOUDFLARE_ACCOUNT, email: 'ada@example.com', reason: 'hard_bounce', readOnly: false, note: null, createdAt: clock.now, expiresAt: null, scope: { type: 'sending_domain', value: SUB } })
    expect(await api.pump()).toEqual({ acked: 1, retried: 0 })
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.bounced', 'suppression.added'])
    expect((await row())!.events.filter((event) => event.type === 'bounced')).toHaveLength(1)
  })

  test('stops waiting for the list after two minutes', async () => {
    const { api, clock, messageId, outbox, told } = await sentOne()
    await told('bounced', { messageId, recipient: 'ada@example.com', bounce: { type: 'hard', reason: '550' } })
    clock.now += 121_000
    expect(await api.pump()).toEqual({ acked: 1, retried: 0 })
    expect(toldOf(outbox)).not.toContain('suppression.added')
  })

  test('takes a soft bounce as a bounce that puts nobody on the list', async () => {
    const { messageId, outbox, row, told } = await sentOne()
    expect(await told('bounced', { messageId, recipient: 'ada@example.com', bounce: { type: 'soft', reason: '452 mailbox full' } })).toEqual({ acked: 1, retried: 0 })
    expect(await row()).toMatchObject({ status: 'bounced' })
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.bounced'])
  })

  test('hears of a complaint, a failure and an email it did not let out', async () => {
    const complained = await sentOne()
    await complained.told('complained', { messageId: complained.messageId, recipient: 'ada@example.com', complaint: { type: 'abuse' } })
    expect(await complained.row()).toMatchObject({ status: 'complained' })

    const failed = await sentOne()
    await failed.told('failed', { messageId: failed.messageId, recipient: 'ada@example.com', failure: { reason: 'delivery_failed' } })
    expect(await failed.row()).toMatchObject({ status: 'failed' })
    expect((await failed.row())!.events.at(-1)!.detail).toContain('could not hand it to the mail server of the recipient')
    expect(toldOf(failed.outbox)).toEqual(['email.failed'])

    const stopped = await sentOne()
    await stopped.told('rejected', { messageId: stopped.messageId, recipient: 'ada@example.com', rejection: { reason: 'suppressed', party: 'recipient', detail: '' } })
    expect(await stopped.row()).toMatchObject({ status: 'failed' })
    expect((await stopped.row())!.events.at(-1)!.detail).toBe('Left out, because they are on the suppression list of the Cloudflare account: ada@example.com.')
  })

  test('blames the sender and not the recipient when it is the sender who is on the list', async () => {
    const stopped = await sentOne()
    await stopped.told('rejected', { messageId: stopped.messageId, recipient: 'ada@example.com', rejection: { reason: 'suppressed', party: 'sender', detail: 'Sender is suppressed' } })
    expect(await stopped.row()).toMatchObject({ status: 'failed' })
    expect((await stopped.row())!.events.at(-1)!.detail).toBe('Sender is suppressed')
    expect(toldOf(stopped.outbox)).toEqual(['email.failed'])
  })

  test('finds the email by its people when the report names it in another form', async () => {
    const { messageId, row, told, call } = await sentOne()
    const other = await call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, to: 'grace@example.com' })
    expect(await told('delivered', { messageId: '0101018f7d0c4d9a-msg-deadbeef', recipient: 'ada@example.com', subject: 'Hi' })).toEqual({ acked: 1, retried: 0 })
    expect(await row()).toMatchObject({ status: 'delivered', providerId: messageId })
    await told('complained', { messageId: '0101018f7d0c4d9a-msg-deadbeef', recipient: 'ada@example.com', complaint: { type: 'abuse' } })
    expect(await row()).toMatchObject({ status: 'complained' })
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: other.body.id }))).body.status).toBe('queued')
  })

  test('asks again for a report that came before its email was written, and drops one nobody here sent', async () => {
    const { api, clock, told } = await sentOne()
    expect(await told('delivered', { messageId: `<unknown@${SUB}>`, recipient: 'nobody@example.com' })).toEqual({ acked: 0, retried: 1 })
    expect(api.state.queues[0]!.messages[0]).toMatchObject({ attempts: 2, delaySeconds: 30 })
    expect(await api.pump()).toEqual({ acked: 0, retried: 1 })
    expect(api.state.queues[0]!.messages[0]!.delaySeconds).toBe(60)
    clock.now += 601_000
    expect(await api.pump()).toEqual({ acked: 1, retried: 0 })
  })

  test('answers one report of a batch without holding up the others', async () => {
    const { api, messageId, row } = await sentOne()
    api.tell('delivered', { messageId: `<unknown@${SUB}>`, sender: `hello@${SUB}`, recipient: 'nobody@example.com' })
    api.tell('delivered', { messageId, sender: `hello@${SUB}`, recipient: 'ada@example.com' })
    expect(await api.pump()).toEqual({ acked: 1, retried: 1 })
    expect(await row()).toMatchObject({ status: 'delivered' })
  })

  test('keeps the reports in the queue while this server is away, and turns away what Cloudflare did not sign', async () => {
    const { api, app, messageId, reach, row, told } = await sentOne()
    reach.down = true
    expect(await told('delivered', { messageId, recipient: 'ada@example.com' })).toEqual({ acked: 0, retried: 1 })
    reach.down = false
    reach.status = 502
    expect(await api.pump()).toEqual({ acked: 0, retried: 1 })
    reach.status = 0
    api.state.workers[0]!.bindings.find(({ name }) => name === 'SERVER_SECRET')!.text = 'f'.repeat(64)
    expect(await api.pump()).toEqual({ acked: 0, retried: 1 })
    expect(await row()).toMatchObject({ status: 'queued' })
    const bare = await app.fetch(new Request('http://localhost/webhooks/cloudflare', { method: 'POST', body: '{"events":[]}' }), ENV)
    expect(bare.status).toBe(401)
    expect(await bare.json()).toEqual({ outcome: 'unverified', again: [] })
  })

  test('keeps the reports when a page answers in place of this server, and when it cannot take one of them', async () => {
    const world = await sentOne()
    const { api, messageId, row, store } = world
    const about = { messageId, sender: `hello@${SUB}`, recipient: 'ada@example.com' }
    api.reachedBy(async () => new Response('<html>Sign in</html>', { status: 200 }))
    api.tell('delivered', about)
    expect(await api.pump()).toEqual({ acked: 0, retried: 1 })
    api.reachedBy(async () => Response.json({ hello: 'world' }))
    expect(await api.pump()).toEqual({ acked: 0, retried: 1 })
    api.reachedBy(async (request) => world.app.fetch(new Request(request.url.replace(API, ORIGIN), request), ENV))

    const { findMany } = store
    store.findMany = (async (...given: Parameters<typeof findMany>) => {
      if (given.includes('0101018f7d0c4d9a-msg-locked')) throw new Error('database is locked')
      return findMany(...given)
    }) as typeof findMany
    api.state.queues[0]!.messages = []
    api.tell('delivered', { ...about, messageId: '0101018f7d0c4d9a-msg-locked' })
    api.tell('delivered', about)
    const answered = await api.pump()
    store.findMany = findMany
    expect(answered.acked).toBeGreaterThanOrEqual(1)
    expect(await row()).toMatchObject({ status: 'delivered' })
  })

  test('finds the email by the id of a report without its brackets or its host', async () => {
    for (const shape of [(id: string) => id.slice(1, -1), (id: string) => id.slice(1).split('@')[0]!, (id: string) => id]) {
      const first = await sentOne()
      const second = await first.call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
      await first.told('delivered', { messageId: shape(first.messageId), recipient: 'ada@example.com', subject: 'Hi' })
      expect(await first.row()).toMatchObject({ status: 'delivered', providerId: first.messageId })
      expect(await rowOf(first, second.body.id)).toMatchObject({ status: 'queued' })
    }
  })

  test('keeps what was reported to each of several people', async () => {
    const { messageId, row, told } = await sentOne({ to: ['ada@example.com', 'grace@example.com'] })
    await told('delivered', { messageId, recipient: 'ada@example.com' })
    await told('bounced', { messageId, recipient: 'grace@example.com', bounce: { type: 'soft', reason: '452 full' } })
    const events = (await row())!.events
    expect(events.map((event) => event.type)).toEqual(expect.arrayContaining(['delivered', 'bounced']))
  })

  test('goes on hearing of the emails of another domain of the same account', async () => {
    const world = cloudflareWorld(kind)
    await world.domainAdded(SUB)
    await world.domainAdded(ZONE)
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, { ...letter, from: `hello@${ZONE}` })
    const { messageId } = world.api.state.sends[0]!
    await world.told('delivered', { messageId, sender: `hello@${ZONE}`, recipient: 'ada@example.com' })
    expect(await rowOf(world, sent.body.id)).toMatchObject({ status: 'delivered' })
  })
})
