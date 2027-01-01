import { DOMAIN, INBOUND, openEmailWorld, STORES } from '#api-test/open-email-world'
import { API_PATHS } from '#api/constants/api-paths'
import { describe, expect, test } from 'bun:test'

const receiving = async (kind: string) => {
  const world = openEmailWorld(kind)
  world.api.state.domains.push({
    domain: DOMAIN,
    sendVerified: false,
    sendHold: null,
    sendOnly: false,
  })
  await world.domainAdded()
  const support = `support@${DOMAIN}`
  const inbox = (await world.call('POST', API_PATHS.DASHBOARD_INBOXES, { address: support })).body
  let arrived = 0
  const arrive = async (message: Record<string, unknown>, from = 'grace@example.net') => {
    arrived += 1
    world.clock.now += 1_000
    const answer = await world.hook(INBOUND, {
      deliveryId: `dlv_${arrived}`,
      from,
      to: support,
      receivedAt: Math.floor(world.clock.now / 1_000),
      size: 400,
      message: {
        from: [{ email: 'grace@example.net', name: 'Grace Hopper' }],
        subject: 'A question',
        text: 'Hello',
        messageId: `<m${arrived}@example.net>`,
        headers: {},
        attachments: [],
        ...message,
      },
    })
    const [mail] = (await world.call('GET', API_PATHS.DASHBOARD_INBOUND)).body.data
    return { outcome: answer.body.outcome, mail }
  }
  return { ...world, arrive, inbox, support }
}

const auth = (given: {
  spf?: string | null
  dkim?: string | null
  dmarc?: string | null
  arc?: string | null
}) => ({
  spf: null,
  dkim: null,
  dmarc: null,
  arc: null,
  junk: false,
  ...given,
})

describe.each(Object.keys(STORES))(
  'who wrote a mail that OpenEmail hands over on the %s store',
  (kind) => {
    test.each([
      [
        'verified',
        'passes the policy of its domain',
        auth({ spf: 'pass', dkim: 'pass', dmarc: 'pass' }),
        'grace@example.net',
      ],
      [
        'failed',
        'fails it, whatever the domain asks for',
        auth({ spf: 'pass', dkim: 'none', dmarc: 'fail:reject' }),
        'bounce@mailer.test',
      ],
      [
        'unknown',
        'fails it after a list passed it on',
        auth({ dmarc: 'fail:none', arc: 'pass' }),
        'list@lists.test',
      ],
      [
        'verified',
        'has no policy and came from its own servers',
        auth({ spf: 'pass', dmarc: 'none' }),
        'bounce@mail.example.net',
      ],
      [
        'unknown',
        'has no policy and came from somewhere else',
        auth({ spf: 'pass', dmarc: 'none' }),
        'bounce@mailer.test',
      ],
    ])('is %s when it %s', async (check, _when, given, from) => {
      const { arrive } = await receiving(kind)
      expect((await arrive({ auth: given }, from)).mail.senderCheck).toBe(check)
    })

    test('is not said where OpenEmail did not look, or where a message names two authors', async () => {
      const { arrive } = await receiving(kind)
      expect((await arrive({})).mail.senderCheck).toBeNull()
      const pass = auth({ spf: 'pass', dkim: 'pass', dmarc: 'pass' })
      const two = [
        { email: 'grace@example.net', name: null },
        { email: 'boss@acme.test', name: null },
      ]
      expect((await arrive({ auth: pass, from: two })).mail.senderCheck).toBeNull()
      const written = { from: ['grace@example.net', 'boss@acme.test'] }
      expect((await arrive({ auth: pass, headers: written })).mail.senderCheck).toBeNull()
    })

    test('decides whether an answer that names no mail joins its thread by its subject', async () => {
      const { arrive, call } = await receiving(kind)
      const pass = auth({ spf: 'pass', dkim: 'pass', dmarc: 'pass' })
      const threads = async () => (await call('GET', API_PATHS.DASHBOARD_THREADS)).body.data
      await arrive({ auth: pass })
      await arrive({ auth: pass, subject: 'Re: A question' })
      expect(await threads()).toHaveLength(1)
      await arrive({ auth: auth({ dmarc: 'fail:reject' }), subject: 'Re: A question' })
      expect(await threads()).toHaveLength(2)
    })
  },
)

describe('the thread ids of a mail that leaves through OpenEmail', () => {
  const sentWith = async (headers: Record<string, string>) => {
    const world = openEmailWorld('memory')
    await world.domainAdded()
    const sent = await world.call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: `hello@${DOMAIN}`,
      to: 'ada@example.com',
      subject: 'Hi',
      text: 'Hello',
      headers,
    })
    expect(sent.status).toBe(200)
    return world.api.sent()[0]!.body as { inReplyTo?: string; references?: string[] }
  }
  const ids = (count: number) => Array.from({ length: count }, (_, index) => `<m${index}@a.io>`)

  test('are the first and the newest when a thread is longer than OpenEmail takes', async () => {
    const all = ids(80)
    const { references } = await sentWith({ References: all.join(' ') })
    expect(references).toHaveLength(50)
    expect(references).toEqual([all[0]!, ...all.slice(-49)])
  })

  test('are left out one by one when they are too long, and the mail still goes', async () => {
    const long = `<${'x'.repeat(600)}@example.net>`
    expect(
      await sentWith({
        References: `<a@example.net> ${long} <b@example.net>`,
        'In-Reply-To': long,
      }),
    ).toMatchObject({
      references: ['<a@example.net>', '<b@example.net>'],
    })
    expect((await sentWith({ 'In-Reply-To': long })).inReplyTo).toBeUndefined()
    expect((await sentWith({ 'In-Reply-To': '<a@example.net>' })).inReplyTo).toBe('<a@example.net>')
  })

  test('are read where two stand with no space between them', async () => {
    expect((await sentWith({ References: '<a@example.net><b@example.net>' })).references).toEqual([
      '<a@example.net>',
      '<b@example.net>',
    ])
  })
})
