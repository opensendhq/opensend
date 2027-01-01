import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { amazonSesPortsOf } from '#api/lib/dashboard/amazon-ses-ports'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { fakeInboundBytes } from '#api/testing/fake-inbound-files'
import { amazonWorld, APEX, DAY, ENV, HOUR, letter, MINUTE, STORES, SUB, WORKSPACE } from '#api-test/amazon-ses-world'

type World = ReturnType<typeof amazonWorld>

const UNTRACKED = { opens: false, clicks: false }
const PAUSED = { status: 400, code: 'SendingPausedException', message: 'Paused' }
const SENDER_GONE = 'no longer holds the domain of this email as verified'
const WORKSPACE_PAUSED = 'has paused the sending of this workspace'
const EMAILS = API_PATHS.DASHBOARD_EMAILS
const rowOf = ({ store }: World, id: string) => store.get('emails', WORKSPACE, id)
const simpleOf = (body: any) => body.Content.Simple
const bodyOf = ({ api }: World, place = 0) => api.state.sends[place]!.body as any

describe.each(Object.keys(STORES))('sending through Amazon SES on the %s store', (kind) => {
  test('hands an email over whole, in one request, as Amazon asks for it', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, did, amazon } = world
    await ready()
    const sent = await call('POST', EMAILS, {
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
    expect(did('SendEmail')).toHaveLength(1)
    const stem = await amazon.stem()
    const text = (Data: string) => ({ Data, Charset: 'UTF-8' })
    expect(bodyOf(world)).toEqual({
      FromEmailAddress: `Acme <hello@${SUB}>`,
      Destination: {
        ToAddresses: ['ada@example.com', 'grace@example.com'],
        CcAddresses: ['linus@example.com'],
        BccAddresses: ['audit@example.com'],
      },
      ReplyToAddresses: ['support@acme.test'],
      Content: {
        Simple: {
          Subject: text('Your receipt'),
          Body: { Text: text('Thanks'), Html: text('<p>Thanks</p>') },
          Headers: [
            { Name: 'X-Order', Value: '42' },
            { Name: 'List-Id', Value: 'receipts.acme.test' },
          ],
          Attachments: [
            { FileName: 'receipt.txt', RawContent: btoa('10 EUR'), ContentTransferEncoding: 'BASE64', ContentDisposition: 'ATTACHMENT', ContentType: 'text/plain' },
            { FileName: 'logo.png', RawContent: btoa('png'), ContentTransferEncoding: 'BASE64', ContentDisposition: 'INLINE', ContentType: 'image/png', ContentId: 'logo' },
          ],
        },
      },
      EmailTags: [
        { Name: expect.any(String), Value: WORKSPACE },
        { Name: expect.any(String), Value: sent.body.id },
      ],
      ConfigurationSetName: stem,
      TenantName: `${stem}-${WORKSPACE}`,
      ConfigurationOverrides: { Tracking: { OpenTrackingEnabled: expect.any(String), ClickTrackingEnabled: expect.any(String) } },
    })
    expect((await rowOf(world, sent.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)
  })

  test('writes names, subjects and headers of any language so that they arrive', async () => {
    const world = amazonWorld(kind)
    const { call, ready } = world
    await ready()
    const sent = await call('POST', EMAILS, {
      from: `Müller & Söhne <hello@${SUB}>`,
      to: 'ada@example.com',
      subject: 'Grüße aus Köln',
      text: 'Grüße',
      headers: { 'X-Greeting': 'Grüße' },
    })
    expect(sent.body).toMatchObject({ status: 'queued' })
    const body = bodyOf(world)
    expect(body.FromEmailAddress).toMatch(/^=\?utf-8\?B\?\S+\?= <hello@send\.acme\.test>$/i)
    expect(body.ReplyToAddresses).toBeUndefined()
    expect(simpleOf(body).Subject.Data).toBe('Grüße aus Köln')
    expect(simpleOf(body).Headers[0].Value).toMatch(/^=\?utf-8\?B\?\S+\?=$/i)
  })

  test('writes the name of a person an automation writes to so that it arrives', async () => {
    const world = amazonWorld(kind)
    const { call, ready } = world
    await ready()
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'reader@example.com' })
    const step = { id: 'tell', kind: 'send_email', from: `Jürgen <hello@${SUB}>`, to: 'Büro Zürich <team@example.com>', subject: 'New', html: '<p>Hi</p>' }
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Tell the team', trigger: { kind: 'event', event: 'person.joined' }, steps: [step] })
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    const run = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, { id: made.body.id }), { email: 'reader@example.com' })
    expect(run.body.status).toBe('completed')
    const { ToAddresses } = bodyOf(world).Destination
    expect(ToAddresses).toEqual([expect.stringMatching(/^=\?utf-8\?B\?\S+\?= <team@example\.com>$/i)])
  })

  test('counts opens and clicks for the emails that ask for it, and for no other', async () => {
    const world = amazonWorld(kind)
    const { call, ready, ports, store } = world
    await ready()
    const sent = await call('POST', EMAILS, { ...letter, html: '<a href="https://acme.test/x">Open</a>' })
    const email = (await store.get('emails', WORKSPACE, sent.body.id))!
    const again = async (tracking: { opens: boolean; clicks: boolean }, place: number) => {
      const other = { ...email, id: `${email.id}x${place}` }
      await ports.deliver!({ email: other, headers: {}, files: [], bulk: false } as any, tracking)
      return bodyOf(world, place).ConfigurationOverrides.Tracking
    }
    expect(await again({ opens: true, clicks: false }, 1)).toEqual({ OpenTrackingEnabled: 'ENABLED', ClickTrackingEnabled: 'DISABLED' })
    expect(await again({ opens: false, clicks: true }, 2)).toEqual({ OpenTrackingEnabled: 'DISABLED', ClickTrackingEnabled: 'ENABLED' })
    expect(await again(UNTRACKED, 3)).toEqual({ OpenTrackingEnabled: 'DISABLED', ClickTrackingEnabled: 'DISABLED' })
  })

  test('says which header Amazon does not take before anything leaves', async () => {
    const { call, ready, did } = amazonWorld(kind)
    await ready()
    const refused = async (headers: Record<string, string>) => {
      const answer = await call('POST', EMAILS, { ...letter, headers })
      expect(answer.status).toBe(422)
      return answer.body.error.message as string
    }
    expect(await refused({ 'X-SES-Tenant': 'another' })).toContain('X-SES-Tenant')
    expect(await refused({ 'X-Long': 'a'.repeat(996) })).toContain('X-Long')
    expect(await refused({ 'X-Long': 'a'.repeat(991) })).toContain('996 characters, its name included')
    const many = Object.fromEntries(Array.from({ length: 16 }, (_, index) => [`X-Own-${index}`, 'yes']))
    expect(await refused(many)).toContain('at most 15 headers')
    expect(did('SendEmail')).toHaveLength(0)
    expect((await call('POST', EMAILS, { ...letter, headers: { 'X-Long': 'a'.repeat(990) } })).status).toBe(200)
  })

  test('keeps the thread of a long conversation within what a header may hold', async () => {
    const world = amazonWorld(kind)
    const { call, ready, ports, store } = world
    await ready()
    const sent = await call('POST', EMAILS, letter)
    const email = { ...(await store.get('emails', WORKSPACE, sent.body.id))!, id: 'em_another' }
    const ids = Array.from({ length: 90 }, (_, index) => `<message-number-${index}@example.net>`)
    const headers = { References: ids.join(' '), 'In-Reply-To': ids.at(-1)! }
    expect(await ports.deliver!({ email, headers, files: [], bulk: false } as any, UNTRACKED)).toMatchObject({ accepted: true })
    const [references, answered] = simpleOf(bodyOf(world, 1)).Headers
    expect(answered).toEqual({ Name: 'In-Reply-To', Value: ids.at(-1)! })
    expect(references.Value.length).toBeLessThanOrEqual(996 - 'References'.length)
    expect(references.Value.startsWith(ids[0]!)).toBe(true)
    expect(references.Value.endsWith(ids.at(-1)!)).toBe(true)
  })

  test('names a file so that Amazon takes it, and passes on what Amazon says of one it does not take', async () => {
    const world = amazonWorld(kind)
    const { call, ready } = world
    await ready()
    const attached = (file: Record<string, unknown>) => call('POST', EMAILS, { ...letter, attachments: [{ content: btoa('x'), ...file }] })
    expect((await attached({ filename: 'invoice', contentType: 'application/pdf' })).status).toBe(200)
    expect((await attached({ filename: 'notes', contentType: 'application/x-something' })).status).toBe(200)
    const files = [0, 1].map((place) => simpleOf(bodyOf(world, place)).Attachments[0])
    expect(files[0]).toMatchObject({ FileName: 'invoice.pdf', ContentType: 'application/pdf' })
    expect(files[1].FileName).toMatch(/^notes\.[a-z]+$/)
    expect((await attached({ filename: 'table.txt', contentType: `text/plain; name="${'x'.repeat(80)}"` })).status).toBe(200)
    expect(simpleOf(bodyOf(world, 2)).Attachments[0].ContentType ?? '').not.toContain('xxx')
    const refused = await attached({ filename: 'setup.exe', contentType: 'application/octet-stream' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Unsupported attachment type')
  })

  test('shortens the id of a picture in the text to what Amazon takes, in the file and in the text alike', async () => {
    const world = amazonWorld(kind)
    const { call, ready } = world
    await ready()
    const [long, longer] = ['a'.repeat(100), `${'a'.repeat(99)}b`]
    const attachments = [long, longer, 'short'].map((contentId, place) => ({ filename: `logo${place}.png`, content: btoa('x'), contentType: 'image/png', contentId }))
    const html = `<img src="cid:${long}"><img src="cid:${longer}"><img src="cid:short">`
    const sent = await call('POST', EMAILS, { ...letter, html, attachments })
    expect(sent.status).toBe(200)
    const { Attachments, Body } = simpleOf(bodyOf(world))
    const ids = Attachments.map(({ ContentId }: any) => ContentId as string)
    expect(new Set(ids).size).toBe(3)
    expect(ids[2]).toBe('short')
    expect(Math.max(...ids.map((id: string) => id.length))).toBe(78)
    expect(Body.Html.Data).toBe(ids.map((id: string) => `<img src="cid:${id}">`).join(''))
    expect((await rowOf(world, sent.body.id))!.html).toBe(html)
  })

  test('fetches a file given by address and carries it in the email, and refuses one it cannot fetch', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, links } = world
    await ready()
    links.hold('https://files.acme.test/report.pdf', fakeInboundBytes(1_000))
    const attached = (path: string) => call('POST', EMAILS, { ...letter, attachments: [{ filename: 'report.pdf', path }] })
    expect((await attached('https://files.acme.test/report.pdf')).status).toBe(200)
    expect(atob(simpleOf(bodyOf(world)).Attachments[0].RawContent)).toHaveLength(1_000)
    const lost = await attached('https://files.acme.test/gone.pdf')
    expect(lost.status).toBe(422)
    expect(lost.body.error.message).toContain('could not be fetched')
    expect(api.state.sends).toHaveLength(1)
  })

  test('gives the reason of a refusal in words a person can act on, and stores nothing', async () => {
    const { api, call, ready } = amazonWorld(kind)
    await ready()
    const before = (await call('GET', EMAILS)).body.total
    const refusals: [Record<string, unknown>, string][] = [
      [{ code: 'AccountSuspendedException', message: 'Account is paused' }, 'has stopped the sending of this AWS account'],
      [{ code: 'SendingPausedException', message: 'Paused' }, 'Sending is paused at Amazon SES'],
      [{ code: 'MailFromDomainNotVerifiedException', message: 'Mail FROM' }, 'bounce records of this domain'],
      [{ code: 'MessageRejected', message: 'Email address is not verified. The following identities failed the check in region EU-WEST-1: hello@send.acme.test' }, SENDER_GONE],
      [{ code: 'MessageRejected', message: 'Email address is not verified. The following identities failed the check in region EU-WEST-1: ada@example.com, "Acme" <hello@SEND.acme.test>...' }, SENDER_GONE],
      [{ code: 'MessageRejected', message: 'Email address is not verified. The following identities failed the check in region EU-WEST-1: ada@mysend.acme.test, ada@example.com' }, 'AWS answered: Email address is not verified'],
      [{ code: 'BadRequestException', message: 'The subject is too odd' }, 'AWS answered: The subject is too odd'],
      [{ status: 403, code: 'AccessDeniedException', message: 'User: arn:aws:iam::1:user/x is not authorized to perform: ses:SendEmail on resource: *' }, 'ses:SendEmail'],
    ]
    for (const [fault, said] of refusals) {
      api.fail('SendEmail', { status: 400, ...fault })
      const refused = await call('POST', EMAILS, letter)
      expect(refused.status).toBe(422)
      expect(refused.body.error.code).toBe('send_refused')
      expect(refused.body.error.message).toContain(said)
    }
    expect((await call('GET', EMAILS)).body.total).toBe(before)
  })

  test('names the right to say what is tracked when the key lacks that alone', async () => {
    const { api, call, ready } = amazonWorld(kind)
    await ready()
    api.state.lacking = ['ses:ApplyTrackingConfigurationOverrides']
    const refused = await call('POST', EMAILS, letter)
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('The access key may not do this at AWS: ses:ApplyTrackingConfigurationOverrides.')
    expect(api.state.sends).toHaveLength(0)
  })

  test('ties a domain to its workspace again when Amazon lost the tie, and sends the email it refused for that', async () => {
    const { api, call, did, ready } = amazonWorld(kind)
    await ready()
    const [tenant] = Object.values(api.state.tenants)
    const tied = [...tenant!.resources]
    tenant!.resources = tied.filter((resource) => !resource.includes(':identity/'))
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    expect(tenant!.resources.toSorted()).toEqual(tied.toSorted())
    expect(did('SendEmail')).toHaveLength(2)
    expect(api.state.sends).toHaveLength(1)
  })

  test('says that the account is in the sandbox when that is why a recipient was refused', async () => {
    const { api, call, ready } = amazonWorld(kind)
    api.state.account.production = false
    api.state.boxed = ['ada@example.com']
    await ready()
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    const refused = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('still in the sandbox')
    delete api.state.identities[SUB]
    const gone = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com' })
    expect(gone.body.error.message).toContain(SENDER_GONE)
  })

  test('takes an unverified recipient for the sandbox too while the key may not read the account', async () => {
    const { api, call, ready } = amazonWorld(kind)
    api.state.account.production = false
    api.state.boxed = ['ada@example.com']
    api.state.lacking = ['ses:GetAccount']
    await ready()
    const refused = await call('POST', EMAILS, { ...letter, to: 'stranger@example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('still in the sandbox')
  })

  test('looks at a domain again within a minute when Amazon says that it holds it no more', async () => {
    const { api, call, clock, publishes, ready, store, turn } = amazonWorld(kind)
    const { id } = await ready()
    await turn()
    const status = async () => (await store.get('domains', WORKSPACE, id))!.status
    delete api.state.identities[SUB]
    clock.now += MINUTE + 1
    await turn()
    expect(await status()).toBe('verified')
    expect((await call('POST', EMAILS, letter)).body.error).toMatchObject({
      code: 'send_refused',
      message: expect.stringContaining(SENDER_GONE),
    })
    clock.now += MINUTE + 1
    await turn()
    expect(await status()).toBe('pending')
    expect(api.state.identities[SUB]).toBeDefined()
    publishes((await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))).body)
    api.verify(SUB)
    clock.now += 15 * MINUTE + 1
    await turn()
    expect(await status()).toBe('verified')
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
  })

  test('says when Amazon has paused this workspace alone, whatever it answers a send with, and when that is over', async () => {
    const { api, call, clock, did, ready, store, turn } = amazonWorld(kind)
    const { id } = await ready()
    await turn()
    const asked = did('GetTenant').length
    const noted = async () => {
      const { events, status } = (await store.get('domains', WORKSPACE, id))!
      return [status, events.at(-1)!.detail]
    }
    const [tenant] = Object.values(api.state.tenants)
    const before = await noted()
    tenant!.sending = 'DISABLED'
    for (const fault of [{}, { code: 'BadRequestException', message: 'Not now' }, { code: 'SendingPausedException', message: 'Paused' }]) {
      if (fault.code) api.fail('SendEmail', { status: 400, ...fault })
      const refused = await call('POST', EMAILS, letter)
      expect(refused.status).toBe(422)
      expect(refused.body.error).toMatchObject({ code: 'send_refused', message: expect.stringContaining(WORKSPACE_PAUSED) })
    }
    expect(did('GetTenant')).toHaveLength(asked + 1)
    clock.now += MINUTE + 1
    await turn()
    expect(await noted()).toEqual(['verified', expect.stringContaining(WORKSPACE_PAUSED)])
    tenant!.sending = 'REINSTATED'
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    clock.now += 2 * MINUTE + 1
    await turn()
    expect(await noted()).toEqual(before)
  })

  test('asks about the workspace once for many refusals, and takes a refusal as it is while nothing is known', async () => {
    const { api, call, clock, did, ready } = amazonWorld(kind)
    await ready()
    const asked = did('GetTenant').length
    api.fail('SendEmail', { times: 5, status: 400, code: 'BadRequestException', message: 'The subject is too odd' })
    const answers = await Promise.all(Array.from({ length: 5 }, () => call('POST', EMAILS, letter)))
    expect(answers.map(({ body }) => body.error.message)).toEqual(Array.from({ length: 5 }, () => expect.stringContaining('The subject is too odd')))
    expect(did('GetTenant')).toHaveLength(asked + 1)
    api.state.lacking = ['ses:GetTenant']
    clock.now += 10 * MINUTE
    api.fail('SendEmail', { status: 400, code: 'BadRequestException', message: 'The subject is too odd' })
    expect((await call('POST', EMAILS, letter)).body.error.message).toContain('The subject is too odd')
  })

  test('says a domain that was never taken to Amazon has to be verified first', async () => {
    const { call } = amazonWorld(kind)
    const refused = await call('POST', EMAILS, { ...letter, from: 'hello@mail.example.com' })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toContain('Verify the domain first')
  })

  test('waits a moment when Amazon is asked too fast, and says to try later when that does not help', async () => {
    const { api, call, ready, waits, did } = amazonWorld(kind)
    await ready()
    waits.length = 0
    const slow = { status: 429, code: 'TooManyRequestsException', message: 'Maximum sending rate exceeded.' }
    api.fail('SendEmail', { times: 2, ...slow })
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    expect(waits).toEqual(expect.arrayContaining([1_100, 2_200]))
    expect(did('SendEmail')).toHaveLength(3)
    api.fail('SendEmail', { times: 4, ...slow })
    const later = await call('POST', EMAILS, letter)
    expect(later.status).toBe(503)
    expect(later.body.error).toMatchObject({ code: 'platform_unreachable', message: expect.stringContaining('is at its sending rate for now') })
    expect(api.state.sends).toHaveLength(1)
  })

  test('stops asking for a while when the emails of the day are used up', async () => {
    const { api, call, clock, ready, did, ports } = amazonWorld(kind)
    await ready()
    api.state.account.daySent = api.state.account.dayMax
    expect((await call('POST', EMAILS, letter)).status).toBe(503)
    const spent = await call('POST', EMAILS, letter)
    expect(spent.status).toBe(503)
    expect(spent.body.error.message).toBe('This email cannot leave right now. Nothing was sent, so it is safe to try again later. The Amazon SES account has sent as many emails as it may in 24 hours.')
    expect(did('SendEmail')).toHaveLength(1)
    expect(await ports.room!(WORKSPACE, SUB)).toEqual({ left: 0, waitsFor: 'The Amazon SES account has sent as many emails as it may in 24 hours.' })
    api.state.account.daySent = 0
    clock.now += 11 * MINUTE
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
  })

  test('sends an email once when the answer was lost, because Amazon tells that it was taken', async () => {
    let heard = () => undefined as void
    const waiting = new Promise<void>((resolve) => {
      heard = resolve
    })
    const world = amazonWorld(kind, { wait: (ms) => (ms === 20_000 ? waiting : Promise.resolve()) })
    const { api, call, ready, turn, did, drained } = world
    await ready()
    api.fail('SendEmail', { lost: true, kept: true })
    const sending = call('POST', EMAILS, letter)
    while (api.waiting() === 0 || api.state.sends.length === 0) await Bun.sleep(1)
    await turn()
    const sent = await sending
    heard()
    expect(sent.status).toBe(200)
    expect(did('SendEmail')).toHaveLength(1)
    expect((await rowOf(world, sent.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)
    world.clock.now += 5_000
    await drained()
    expect((await rowOf(world, sent.body.id))!.status).toBe('sent')
  })

  test('says that it is not certain when neither an answer nor a word of the email came', async () => {
    const { api, call, ready } = amazonWorld(kind)
    await ready()
    const before = (await call('GET', EMAILS)).body.total
    api.fail('SendEmail', { lost: true })
    const unsure = await call('POST', EMAILS, letter)
    expect(unsure.status).toBe(409)
    expect(unsure.body.error).toMatchObject({ code: 'send_unsure', message: expect.stringContaining('may send it twice') })
    expect((await call('GET', EMAILS)).body.total).toBe(before)
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    expect(api.state.sends).toHaveLength(1)
    api.fail('SendEmail', { lost: true })
    const batch = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails: [letter] })
    expect(batch.body.data[0].error).toEqual({ code: 'send_unsure', message: unsure.body.error.message })
  })

  test('sends no second email when a program repeats an unsure one under its key, once Amazon told of the first', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, drained } = world
    await ready()
    await drained()
    const send = (body: Record<string, unknown> = letter) => call('POST', EMAILS, body, { 'Idempotency-Key': 'order-1' })
    api.state.silent = true
    api.fail('SendEmail', { lost: true, kept: true })
    expect((await send()).body.error.code).toBe('send_unsure')
    expect(api.state.sends).toHaveLength(1)
    api.state.silent = false
    api.tell(api.state.sends[0]!.messageId, 'Send')
    await drained()
    const again = await send()
    expect(again.status).toBe(200)
    expect(api.state.sends).toHaveLength(1)
    expect((await rowOf(world, again.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)
    expect((await send()).body.id).toBe(again.body.id)
    expect((await send({ ...letter, subject: 'Another' })).status).toBe(409)
  })

  test('takes a changed email under the key of an unsure one as a new one', async () => {
    const { api, call, ready } = amazonWorld(kind)
    await ready()
    const send = (subject: string) => call('POST', EMAILS, { ...letter, subject }, { 'Idempotency-Key': 'order-2' })
    api.fail('SendEmail', { lost: true, kept: true })
    expect((await send('First')).body.error.code).toBe('send_unsure')
    expect((await send('Second')).status).toBe(200)
    expect(api.state.sends.map(({ body }: any) => simpleOf(body).Subject.Data)).toEqual(['First', 'Second'])
  })

  test('sends a held email once although the first try gave no answer', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, ready, ports, store, drained } = world
    await ready()
    const made = await call('POST', EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
    expect(made.body.status).toBe('scheduled')
    expect(api.state.sends).toHaveLength(0)
    clock.now += HOUR + 1
    api.fail('SendEmail', { lost: true, kept: true })
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
    await drained()
    clock.now += 2 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
    expect((await rowOf(world, made.body.id))!.providerId).toBe(api.state.sends[0]!.messageId)
  })

  test('holds a scheduled email here until its time, moves it, cancels it, and waits while Amazon is away', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, ready, ports, store } = world
    await ready()
    const at = (ahead: number) => new Date(clock.now + ahead).toISOString()
    const made = await call('POST', EMAILS, { ...letter, scheduledAt: at(HOUR) })
    expect((await call('PATCH', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: made.body.id }), { scheduledAt: at(2 * HOUR) })).status).toBe(200)
    clock.now += HOUR + 1
    expect(await handOverHeldEmails(store, ports)).toBe(0)
    clock.now += HOUR + 1
    api.state.down = true
    await handOverHeldEmails(store, ports)
    expect((await rowOf(world, made.body.id))!.status).toBe('queued')
    api.state.down = false
    clock.now += 2 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)

    const second = await call('POST', EMAILS, { ...letter, scheduledAt: at(HOUR) })
    expect((await call('POST', fillPath(API_PATHS.DASHBOARD_EMAIL_CANCEL, { id: second.body.id }))).body.status).toBe('canceled')
    clock.now += HOUR + 1
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)
  })

  test('keeps a scheduled email while the account may not send, and gives the reason after a day', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, ready, ports, store } = world
    await ready()
    const scheduled = async () => {
      const made = await call('POST', EMAILS, { ...letter, scheduledAt: new Date(clock.now + HOUR).toISOString() })
      clock.now += HOUR + 1
      return made.body.id as string
    }
    const first = await scheduled()
    api.fail('SendEmail', PAUSED)
    await handOverHeldEmails(store, ports)
    expect((await rowOf(world, first))!.status).toBe('queued')
    clock.now += 2 * MINUTE
    await handOverHeldEmails(store, ports)
    expect(api.state.sends).toHaveLength(1)

    const second = await scheduled()
    api.fail('SendEmail', { times: 2, ...PAUSED })
    await handOverHeldEmails(store, ports)
    clock.now += DAY
    await handOverHeldEmails(store, ports)
    const failed = (await rowOf(world, second))!
    expect(failed.status).toBe('failed')
    expect(failed.events.at(-1)!.detail).toContain('Sending is paused at Amazon SES')
    expect(api.state.sends).toHaveLength(1)
  })

  test('tries the step of an automation again while the account may not send, and says why', async () => {
    const { api, call, clock, ready, ports, store } = amazonWorld(kind)
    await ready()
    for (const email of ['reader@example.com', 'grace@example.com']) await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email })
    const step = { id: 'welcome', kind: 'send_email', from: `hello@${SUB}`, subject: 'Welcome', html: '<p>Hi</p>' }
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, { name: 'Welcome', trigger: { kind: 'event', event: 'person.joined' }, steps: [step] })
    const at = { id: made.body.id as string }
    await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, at))
    const enrolled = async (email: string) => {
      const { body } = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_ENROLL, at), { email })
      expect(body.status).toBe('running')
      return async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_RUN, { automationId: at.id, id: body.id }))).body
    }
    const later = async (ms: number) => {
      clock.now += ms + 1
      await advanceAutomations(store, ports)
    }
    api.fail('SendEmail', PAUSED)
    const once = await enrolled('reader@example.com')
    await later(5 * MINUTE)
    expect((await once()).status).toBe('completed')
    expect(api.state.sends).toHaveLength(1)
    const reason = 'Sending is paused at Amazon SES. The SES console says why.'
    api.fail('SendEmail', { times: 7, ...PAUSED })
    const late = await enrolled('grace@example.com')
    for (const pause of [5 * MINUTE, 15 * MINUTE, HOUR, HOUR, HOUR, HOUR]) {
      await later(pause)
      expect(await late()).toMatchObject({ status: 'running', steps: [{ outcome: 'waiting', detail: reason }] })
    }
    await later(HOUR)
    expect(await late()).toMatchObject({ status: 'completed', steps: [{ outcome: 'sent' }] })
    expect(api.state.sends).toHaveLength(2)
    api.fail('SendEmail', { times: 40, ...PAUSED })
    await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: 'linus@example.com' })
    const never = await enrolled('linus@example.com')
    const tried = () => api.state.calls.filter(({ operation }) => operation === 'SendEmail').length
    const before = tried()
    for (const pause of [5 * MINUTE, 15 * MINUTE]) await later(pause)
    for (let hour = 0; hour < 23; hour += 1) await later(HOUR)
    expect((await never()).status).toBe('running')
    await later(HOUR)
    expect(await never()).toMatchObject({ status: 'failed', reason: 'send_refused', detail: reason, steps: [{ outcome: 'failed', detail: reason }] })
    expect(tried() - before).toBe(26)
    expect(api.state.sends).toHaveLength(2)
  })

  test('sends a batch several at a time, and says which ones were refused', async () => {
    const { api, call, ready } = amazonWorld(kind)
    await ready()
    const emails = [letter, { ...letter, headers: { 'X-SES-Tenant': 'another' } }, { ...letter, to: 'grace@example.com' }]
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(sent.status).toBe(200)
    expect(sent.body.data.map((item: any) => [item.index, item.status, item.error?.code ?? null])).toEqual([
      [0, 'queued', null],
      [1, null, 'send_refused'],
      [2, 'queued', null],
    ])
    expect(sent.body.data[1].error.message).toContain('X-SES-Tenant')
    const again = await call('POST', API_PATHS.DASHBOARD_EMAIL_BATCH, { emails }, { 'Idempotency-Key': 'batch-1' })
    expect(again.body).toEqual(sent.body)
    expect(api.state.sends).toHaveLength(2)
  })

  test('sends a broadcast with a way to unsubscribe, no faster than the account may', async () => {
    const world = amazonWorld(kind)
    const { api, call, clock, ready, ports, store } = world
    await ready()
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
    for (let person = 0; person < 7; person += 1) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `reader${person}@example.com`, audienceIds: [audience.body.id] })
    }
    const html = '<p>Hi, <a href="https://acme.test/news">read on</a> or <a href=\'{{unsubscribe_url}}\'>leave</a>.</p>'
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, html })
    api.state.account.dayMax = 20
    api.state.account.daySent = 14
    clock.now += 2 * MINUTE
    const begun = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    expect(begun.status).toBe(200)
    await advanceDueBroadcasts(store, ports)
    expect(api.state.sends.length).toBeLessThanOrEqual(5)
    expect(api.state.sends.length).toBeGreaterThan(0)
    api.state.account.dayMax = 50_000
    for (let minute = 0; minute < 4; minute += 1) {
      clock.now += 2 * MINUTE
      await advanceDueBroadcasts(store, ports)
    }
    const people = api.state.sends.flatMap(({ recipients }) => recipients)
    expect(new Set(people).size).toBe(7)
    expect(people).toHaveLength(7)
    const headers = simpleOf(bodyOf(world)).Headers.map(({ Name }: any) => Name.toLowerCase())
    expect(headers).toEqual(expect.arrayContaining(['list-unsubscribe', 'list-unsubscribe-post']))
    const written = simpleOf(bodyOf(world)).Body.Html.Data as string
    expect(written).toContain('<a href="https://acme.test/news">')
    expect(written).toMatch(/<a ses:no-track href='https:\/\/api\.opensend\.test\/v1\/unsubscribe\/[^']+'>leave<\/a>/)
    expect((await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body.status).toBe('sent')
  })

  test('keeps a broadcast for its readers while Amazon does not hold its domain, and goes on afterwards', async () => {
    const { api, call, clock, publishes, ready, ports, store, turn } = amazonWorld(kind)
    const { id } = await ready()
    const audience = await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Product news' })
    for (const person of ['ada', 'grace', 'alan']) {
      await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email: `${person}@example.com`, audienceIds: [audience.body.id] })
    }
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', audienceId: audience.body.id, from: `news@${SUB}`, html: '<p>Hi</p>' })
    const broadcast = async () => (await call('GET', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }))).body
    await turn()
    delete api.state.identities[SUB]
    await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    await advanceDueBroadcasts(store, ports)
    expect(await broadcast()).toMatchObject({ status: 'sending', recipients: 0, failed: 0 })
    clock.now += MINUTE + 1
    await turn()
    await advanceDueBroadcasts(store, ports)
    expect(await broadcast()).toMatchObject({ status: 'sending', recipients: 0, failed: 0 })
    publishes((await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))).body)
    api.verify(SUB)
    clock.now += 15 * MINUTE + 1
    await turn()
    await advanceDueBroadcasts(store, ports)
    expect(await broadcast()).toMatchObject({ status: 'sent', recipients: 3, failed: 0 })
    expect(api.state.sends.flatMap(({ recipients }) => recipients).toSorted()).toEqual(['ada@example.com', 'alan@example.com', 'grace@example.com'])
  })

  test('spreads its letters over time at the rate of the account', async () => {
    const { api, ready, amazon, waits } = amazonWorld(kind)
    api.state.account.rate = 2
    await ready()
    await amazon.pace.account(true)
    waits.length = 0
    const turns = [await amazon.pace.turn(1), await amazon.pace.turn(1), await amazon.pace.turn(2), await amazon.pace.turn(1)]
    expect(turns).toEqual([true, true, true, true])
    expect(waits).toEqual([500, 1_000, 2_000])
    expect(await amazon.pace.turn(60)).toBe(true)
    expect(await amazon.pace.turn(1)).toBe(false)
  })

  test('sends the mail of the server itself, marked as written by a program, and makes nothing of what is reported on it', async () => {
    const env = { ...ENV, MAIL_FROM: `Acme <no-reply@${SUB}>`, SUPPORT_EMAIL: 'help@acme.test' }
    const world = amazonWorld(kind, { env })
    const { api, amazon, ready, store } = world
    const mail = amazonSesPortsOf(amazon, env, store, async () => ({ bytes: null }) as any).mail!
    const code = { to: 'ada@example.com', subject: 'Your code', text: '123456' }
    expect(await mail(code)).toMatchObject({ accepted: false, detail: expect.stringContaining('Verify the domain first') })
    await ready()
    expect(await mail(code)).toMatchObject({ accepted: true })
    expect(bodyOf(world)).toEqual({
      FromEmailAddress: `Acme <no-reply@${SUB}>`,
      Destination: { ToAddresses: ['ada@example.com'] },
      ReplyToAddresses: ['help@acme.test'],
      Content: {
        Simple: {
          Subject: { Data: 'Your code', Charset: 'UTF-8' },
          Body: { Text: { Data: '123456', Charset: 'UTF-8' } },
          Headers: [{ Name: 'Auto-Submitted', Value: 'auto-generated' }],
        },
      },
    })
    expect(api.tell(api.state.sends[0]!.messageId, 'Delivery')).toBe(false)
  })

  test('sends from the subdomain of a workspace as itself, not as its parent', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready } = world
    await ready(APEX)
    await ready(SUB)
    expect((await call('POST', EMAILS, letter)).status).toBe(200)
    expect((await call('POST', EMAILS, { ...letter, from: `hello@${APEX}` })).status).toBe(200)
    expect(api.state.sends).toHaveLength(2)
  })
})

describe.each(Object.keys(STORES))('what Amazon tells of an email on the %s store', (kind) => {
  const sentOne = async (more: Record<string, unknown> = {}) => {
    const world = amazonWorld(kind)
    await world.ready()
    const hook = await world.call('POST', API_PATHS.DASHBOARD_WEBHOOKS, { url: 'https://hooks.acme.test/in', events: ['email.sent', 'email.delivered', 'email.delayed', 'email.bounced', 'email.complained', 'email.failed', 'email.opened', 'email.clicked', 'suppression.added'] })
    expect(hook.status).toBe(200)
    const sent = await world.call('POST', EMAILS, { ...letter, ...more })
    expect(sent.status).toBe(200)
    const id = sent.body.id as string
    world.clock.now += 1_000
    return { ...world, id, row: () => rowOf(world, id), tell: (kindOf: string, about?: Record<string, unknown>) => world.told(id, kindOf, about) }
  }
  const toldOf = (outbox: { body: any }[]) => outbox.map(({ body }) => body.type)

  test('moves the email through the topic and the queue, once, and tells the workspace', async () => {
    const { api, outbox, row, tell, clock, drained, id, sentOf } = await sentOne()
    await drained()
    expect(await row()).toMatchObject({ status: 'sent' })
    await tell('DeliveryDelay')
    expect(await row()).toMatchObject({ status: 'delayed' })
    expect((await row())!.events.at(-1)!.detail).toBe('smtp; 452 4.2.2 mailbox full')
    clock.now += 1_000
    await tell('Delivery')
    expect(await row()).toMatchObject({ status: 'delivered' })
    expect((await row())!.events.at(-1)!.detail).toBe('250 2.6.0 Accepted')
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.delayed', 'email.delivered'])
    const events = (await row())!.events.length
    api.tell(sentOf(id)!.messageId, 'Delivery')
    await drained()
    expect((await row())!.events).toHaveLength(events)
    expect(outbox).toHaveLength(3)
    expect(api.waiting()).toBe(0)
  })

  test('reads a hard bounce with its reason, and says that the address went on the list', async () => {
    const { outbox, row, tell, call } = await sentOne()
    await tell('Bounce')
    expect(await row()).toMatchObject({ status: 'bounced' })
    expect((await row())!.events.at(-1)!.detail).toBe('smtp; 550 5.1.1 user unknown')
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.bounced', 'suppression.added'])
    const listed = await call('GET', API_PATHS.DASHBOARD_SUPPRESSIONS)
    expect(listed.body.data).toEqual([expect.objectContaining({ email: 'ada@example.com', reason: 'bounce' })])
  })

  test('takes a soft bounce as a bounce that puts nobody on the list, and an out-of-office as nothing', async () => {
    const soft = await sentOne()
    await soft.tell('Bounce', { bounceType: 'Transient', bounceSubType: 'MailboxFull' })
    expect(await soft.row()).toMatchObject({ status: 'bounced' })
    expect(toldOf(soft.outbox)).toEqual(['email.sent', 'email.bounced'])
    const away = await sentOne()
    await away.tell('Bounce', { bounceType: 'Transient', bounceSubType: 'AutoReply' })
    expect(await away.row()).toMatchObject({ status: 'sent' })
    expect(toldOf(away.outbox)).toEqual(['email.sent'])
  })

  test('says that an address on the list got nothing, and which one of several it was', async () => {
    const world = await sentOne()
    await world.tell('Bounce')
    world.outbox.length = 0
    const second = await world.call('POST', EMAILS, letter)
    world.clock.now += 1_000
    await world.drained()
    const row = (await world.store.get('emails', WORKSPACE, second.body.id))!
    expect(row.status).toBe('failed')
    expect(row.events.at(-1)!.detail).toBe('Left out, because they are on a suppression list at Amazon: ada@example.com.')
    expect(toldOf(world.outbox)).toEqual(['email.sent', 'email.failed'])

    const third = await world.call('POST', EMAILS, { ...letter, to: ['grace@example.com', 'ada@example.com'] })
    world.clock.now += 1_000
    await world.drained()
    const several = (await world.store.get('emails', WORKSPACE, third.body.id))!
    expect(several.events.at(-1)!.detail).toBe('Left out, because they are on a suppression list at Amazon: ada@example.com.')
  })

  test('hears of a complaint, and of an email Amazon did not let out', async () => {
    const complained = await sentOne()
    await complained.tell('Complaint')
    expect(await complained.row()).toMatchObject({ status: 'complained' })
    expect(toldOf(complained.outbox)).toEqual(['email.sent', 'email.complained', 'suppression.added'])
    const rejected = await sentOne()
    await rejected.tell('Reject')
    expect(await rejected.row()).toMatchObject({ status: 'failed' })
    expect((await rejected.row())!.events.at(-1)!.detail).toContain('virus')
  })

  test('makes no complaint of a report that says a message is no spam', async () => {
    const { outbox, row, tell } = await sentOne()
    await tell('Delivery')
    await tell('Complaint', { complaintFeedbackType: 'not-spam' })
    expect(await row()).toMatchObject({ status: 'delivered' })
    expect(toldOf(outbox)).not.toContain('email.complained')
    expect(toldOf(outbox)).not.toContain('suppression.added')
  })

  test('counts an open and a click of a person, and none of a machine', async () => {
    const { row, tell, clock, outbox } = await sentOne()
    await tell('Delivery')
    await tell('Open', { isBotEvent: 'Likely' })
    await tell('Click', { isBotEvent: 'Likely' })
    expect((await row())!.events.map(({ type }) => type)).not.toContain('opened')
    clock.now += 1_000
    await tell('Open')
    clock.now += 1_000
    await tell('Click')
    expect((await row())!.events.map(({ type }) => type)).toEqual(expect.arrayContaining(['opened', 'clicked']))
    expect((await row())!.events.at(-1)!.detail).toBe('https://acme.test/start')
    expect(toldOf(outbox)).toEqual(['email.sent', 'email.delivered', 'email.opened', 'email.clicked'])
  })

  test('keeps what was told of each of several people', async () => {
    const { row, tell } = await sentOne({ to: ['ada@example.com', 'gone@example.com'] })
    await tell('Delivery', { recipients: ['ada@example.com'] })
    await tell('Bounce', { bouncedRecipients: [{ emailAddress: 'gone@example.com', status: '5.1.1', diagnosticCode: 'smtp; 550 no such user' }] })
    const held = (await row())!
    expect(held.events.map(({ type }) => type)).toEqual(expect.arrayContaining(['delivered', 'bounced']))
    expect(JSON.stringify(held)).toContain('no such user')
  })

  test('waits for the email when Amazon was faster than this server, and gives up on one nobody here sent', async () => {
    const world = amazonWorld(kind)
    const { api, call, ready, drained, turn, store, clock } = world
    await ready()
    const sent = await call('POST', EMAILS, letter)
    const held = (await store.get('emails', WORKSPACE, sent.body.id))!
    await store.remove('emails', WORKSPACE, sent.body.id)
    expect(await turn()).toBe(0)
    expect(api.waiting()).toBe(1)
    await store.insert('emails', held)
    clock.now += 3_000
    await drained()
    expect((await rowOf(world, sent.body.id))!.status).toBe('sent')

    const lost = await call('POST', EMAILS, letter)
    await store.remove('emails', WORKSPACE, lost.body.id)
    const from = clock.now
    for (let taken = 1; taken < 10; taken += 1) {
      await turn()
      expect(api.waiting()).toBe(1)
      clock.now += 2 ** taken * 1_000
    }
    await turn()
    expect(api.waiting()).toBe(0)
    expect(clock.now - from).toBeGreaterThan(10 * MINUTE)
    expect(clock.now - from).toBeLessThan(20 * MINUTE)
  })
})
