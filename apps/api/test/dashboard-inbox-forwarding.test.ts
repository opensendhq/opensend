import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_DOCS_INBOX_BLOCKING, DASHBOARD_DOCS_INBOX_FORWARDING } from '#api/constants/dashboard-docs-inboxes'
import { fillPath } from '#api/constants/paths'
import { inboundFileIdOf } from '#api/lib/dashboard/inbound-files'
import type { DashboardInboxRow } from '#api/types/interfaces/dashboard-inboxes'
import { agentWorld, inboxPath } from '#api-test/inbox-agent-world'
import { DOMAIN, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const SENDS = 'acme.test'
const HELP = `help@${SENDS}`
const SHARED = 'in.ours.test'
const FAILED = { spf: 'fail', dkim: 'fail', dmarc: 'fail', arc: null }
const UNSAID = { spf: 'gray', dkim: 'gray', dmarc: 'gray', arc: null }
const TOKEN = /^fwd-[0-9a-f]{32}@/

const world = async (kind: string, override = {}) => {
  const made = inboxWorld(kind, override)
  const { store, call, linked } = made
  const sendsOnly = async (name: string) => {
    const id = await linked(name)
    const row = (await store.get('domains', WORKSPACE, id))!
    await store.put('domains', {
      ...row,
      records: row.records.map((record) =>
        record.type === 'MX' ? { ...record, status: 'pending' as const } : record,
      ),
    })
    return id
  }
  const create = (body: Record<string, unknown>) => call('POST', API_PATHS.DASHBOARD_INBOXES, body)
  const change = (id: string, body: Record<string, unknown>) => call('PATCH', inboxPath(id), body)
  const inbox = async (id: string) => (await call('GET', inboxPath(id))).body
  const received = (workspaceId = WORKSPACE) =>
    store.rows('inbound', { workspaceId, limit: 100, offset: 0 })
  return { ...made, sendsOnly, create, change, inbox, received }
}

const elsewhere = (over: Partial<DashboardInboxRow> = {}): DashboardInboxRow => ({
  id: 'inb_other',
  workspaceId: 'ws_other',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  address: 'care@other.test',
  domain: 'other.test',
  name: 'Care',
  fromName: null,
  agent: { instructions: null, tone: null, actions: [] },
  labels: [],
  receivingAddress: `fwd-${'a'.repeat(32)}@${SHARED}`,
  forwardedAt: null,
  blocked: [],
  editedAt: Date.now(),
  lastReceivedAt: null,
  ...over,
})

for (const kind of Object.keys(STORES)) {
  describe(`inboxes that get their mail by forwarding (${kind})`, () => {
    test('gives an address to forward to on a domain of yours that receives, near it first', async () => {
      const { store, linked, sendsOnly, create, inbox } = await world(kind)
      for (const { id } of await store.rows('domains', { workspaceId: WORKSPACE, limit: 50, offset: 0 })) {
        await store.remove('domains', WORKSPACE, id)
      }
      await sendsOnly(SENDS)
      expect(await create({ address: HELP, forwarding: true })).toMatchObject({
        status: 422,
        body: { error: { code: 'forwarding_off' } },
      })
      await linked('elsewhere.test')
      const far = await create({ address: `far@${SENDS}`, forwarding: true })
      expect(far.body.receivingAddress).toMatch(/^fwd-[0-9a-f]{32}@elsewhere\.test$/)
      await linked(DOMAIN)
      const made = await create({ address: HELP, name: 'Help', forwarding: true })
      expect(made.status).toBe(200)
      expect(made.body).toMatchObject({ address: HELP, receiving: false, blocked: [] })
      expect(made.body.receivingAddress).toMatch(TOKEN)
      expect(made.body.receivingAddress).toEndWith(`@${DOMAIN}`)
      expect(made.body.receivingAddress).not.toBe(far.body.receivingAddress)
      expect(await inbox(made.body.id)).toEqual(made.body)
    })

    test('takes a domain that only sends with forwarding alone, and never one that does not', async () => {
      const { linked, call, store, create } = await world(kind)
      await linked(DOMAIN)
      const id = await linked(SENDS)
      const row = (await store.get('domains', WORKSPACE, id))!
      await store.put('domains', { ...row, records: row.records.filter(({ type }) => type !== 'MX') })
      const refusal = { status: 422, body: { error: { code: 'inbox_domain' } } }
      expect(await create({ address: HELP })).toMatchObject(refusal)
      expect(await create({ address: HELP, forwarding: false })).toMatchObject(refusal)
      expect((await create({ address: HELP, forwarding: true })).status).toBe(200)
      await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: 'new.test' })
      expect(await create({ address: 'hi@new.test', forwarding: true })).toMatchObject(refusal)
    })

    test('puts forwarded mail into its inbox under the address people wrote to', async () => {
      const { linked, sendsOnly, create, arrive, inbox, received, threads, emailsOf, hooked, told, minutes } =
        await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      await hooked(['email.received', 'inbox.email.received'])
      const { body: made } = await create({ address: HELP, forwarding: true })
      const at = made.receivingAddress
      await arrive({
        to: at,
        from: 'ada@example.com',
        fromName: 'Ada Lovelace',
        subject: 'My order',
        envelopeFrom: `help+caf_=x@${SENDS}`,
        headers: ['Message-ID: <f1@example.com>', `To: ${HELP}, ${at}`, 'Cc: linus@example.org'],
        messageId: '<f1@example.com>',
      })
      await minutes(1)
      const [row, ...more] = await received()
      expect(more).toEqual([])
      expect(row).toMatchObject({ to: HELP, domain: SENDS, from: 'ada@example.com', senderCheck: null })
      const [thread, ...others] = await threads()
      expect(others).toEqual([])
      expect(thread).toMatchObject({ inboxId: made.id, folder: 'inbox', to: [HELP], cc: ['linus@example.org'] })
      expect(JSON.stringify(thread)).not.toContain('fwd-')
      expect(JSON.stringify(await emailsOf(thread!.id))).not.toContain('fwd-')
      expect(told('email.received')[0].data).toMatchObject({ to: HELP, from: 'ada@example.com' })
      expect(JSON.stringify(told())).not.toContain('fwd-')
      expect(await inbox(made.id)).toMatchObject({ receiving: true, unread: 1, receivingAddress: at })
    })

    test('takes the two requests the docs print', async () => {
      const { linked, sendsOnly, create, change } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly('example.com')
      const made = await create({ ...DASHBOARD_DOCS_INBOX_FORWARDING })
      expect([made.status, made.body.address, made.body.name]).toEqual([200, 'support@example.com', 'Support'])
      expect(made.body.receivingAddress).toMatch(TOKEN)
      const set = await change(made.body.id, { ...DASHBOARD_DOCS_INBOX_BLOCKING })
      expect([set.status, set.body.blocked]).toEqual([200, DASHBOARD_DOCS_INBOX_BLOCKING.block])
    })

    test('takes the same forwarded email once', async () => {
      const { linked, sendsOnly, create, event, received, threads } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP, forwarding: true })
      const data = {
        routedMessageId: 'rm_same',
        messageId: '<same@example.com>',
        from: 'ada@example.com',
        fromName: 'Ada',
        subject: 'Once',
        to: made.receivingAddress,
        recipient: made.receivingAddress.replace('@', '+tag@'),
        size: 10,
        spam: false,
        content: { text: 'Once.', html: null, truncated: false, attachments: [] },
      }
      await event('email.routed', data, 'evt_same_1')
      await event('email.routed', data, 'evt_same_2')
      expect(await received()).toHaveLength(1)
      expect(await threads()).toHaveLength(1)
    })

    test('calls a forwarded sender neither verified nor forged, for forwarding breaks the check', async () => {
      const { linked, sendsOnly, create, arrive, received } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP, forwarding: true })
      const checkOf = async (subject: string, letter: Record<string, unknown>) => {
        await arrive({ to: made.receivingAddress, subject, ...letter })
        return (await received()).find((row) => row.subject === subject)?.senderCheck
      }
      expect(await checkOf('passes', {})).toBeNull()
      expect(await checkOf('boss', { from: `boss@${SENDS}`, envelopeFrom: `help@${SENDS}` })).toBeNull()
      expect(await checkOf('says nothing', { verdicts: UNSAID })).toBeNull()
      expect(await checkOf('fails', { verdicts: FAILED })).toBe('unknown')
    })

    test('closes the address when forwarding is turned off, and makes another one later', async () => {
      const { linked, sendsOnly, create, change, arrive, received, threads, inbox } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP, forwarding: true })
      await arrive({ to: made.receivingAddress, subject: 'First' })
      expect((await inbox(made.id)).receiving).toBe(true)
      expect((await change(made.id, { forwarding: true })).body.receivingAddress).toBe(made.receivingAddress)
      const off = await change(made.id, { forwarding: false })
      expect(off.body).toMatchObject({ receivingAddress: null, receiving: false })
      await arrive({ to: made.receivingAddress, subject: 'Too late' })
      expect((await threads()).map((thread) => thread.subject)).toEqual(['First'])
      expect((await received()).find((row) => row.subject === 'Too late')).toMatchObject({
        to: made.receivingAddress,
        domain: DOMAIN,
      })
      const on = await change(made.id, { forwarding: true })
      expect(on.body.receivingAddress).toMatch(TOKEN)
      expect(on.body.receivingAddress).not.toBe(made.receivingAddress)
      expect(on.body.receiving).toBe(false)
    })

    test('does not take mail at a closed address for mail at the next one', async () => {
      const { store, linked, sendsOnly, create, change, arrive, inbox } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP, forwarding: true })
      const amend = store.amend.bind(store)
      let closed = 0
      store.amend = (async (collection: string, workspaceId: string, id: string, what: any) => {
        if (collection === 'inboxes' && what.set?.forwardedAt && closed === 0) {
          closed += 1
          expect((await change(made.id, { forwarding: false })).status).toBe(200)
        }
        return (amend as any)(collection, workspaceId, id, what)
      }) as typeof store.amend
      await arrive({ to: made.receivingAddress, from: 'ada@example.com', subject: 'Just in time' })
      expect(closed).toBe(1)
      expect(await inbox(made.id)).toMatchObject({ receivingAddress: null, receiving: false, unread: 1 })
      const { body: again } = await change(made.id, { forwarding: true })
      expect(again.receivingAddress).toMatch(TOKEN)
      expect(again.receivingAddress).not.toBe(made.receivingAddress)
      expect(again.receiving).toBe(false)
      await arrive({ to: again.receivingAddress, from: 'ada@example.com', subject: 'At the new one' })
      expect(await inbox(made.id)).toMatchObject({ receiving: true, unread: 2 })
    })

    test('turns forwarding on for an inbox that is there, once its domain may send', async () => {
      const { linked, sendsOnly, call, create, change } = await world(kind)
      await linked(DOMAIN)
      const id = await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP })
      expect(made).toMatchObject({ receivingAddress: null, receiving: false })
      expect((await change(made.id, { forwarding: true })).body.receivingAddress).toMatch(TOKEN)
      await change(made.id, { forwarding: false })
      await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
      expect(await change(made.id, { forwarding: true })).toMatchObject({
        status: 422,
        body: { error: { code: 'inbox_domain' } },
      })
      expect((await change(made.id, { forwarding: false })).status).toBe(200)
    })

    test('says that nothing arrives once the domain it forwards to is gone', async () => {
      const { linked, sendsOnly, call, create, arrive, inbox } = await world(kind)
      const id = await linked(DOMAIN)
      await sendsOnly(SENDS)
      const { body: made } = await create({ address: HELP, forwarding: true })
      await arrive({ to: made.receivingAddress })
      expect((await inbox(made.id)).receiving).toBe(true)
      await call('DELETE', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))
      expect((await inbox(made.id)).receiving).toBe(false)
    })

    test('uses the domain kept for forwarding where there is one', async () => {
      const { linked, sendsOnly, create } = await world(kind, { forwardingDomain: SHARED })
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const made = await create({ address: HELP, forwarding: true })
      expect(made.body.receivingAddress).toEndWith(`@${SHARED}`)
    })

    test('hands mail at the shared domain to the workspace of the inbox, and leaves no trace elsewhere', async () => {
      const { store, linked, arrive, received, threads, hooked, told, minutes, files, platformFiles } =
        await world(kind, { forwardingDomain: SHARED })
      await linked(SHARED)
      platformFiles.hold('https://files.platform.test/a1', new TextEncoder().encode('secret'))
      await hooked(['email.received', 'inbox.thread.created', 'inbox.email.received'])
      const other = await store.put('inboxes', elsewhere())
      const ours = (await store.get('workspaces', WORKSPACE, WORKSPACE))!
      await store.put('workspaces', { ...ours, id: 'ws_other', workspaceId: 'ws_other', name: 'Other' })
      const usageOf = async (id: string) => (await store.get('workspaces', id, id))!.usage
      const before = await usageOf(WORKSPACE)
      await arrive({
        to: other.receivingAddress!,
        subject: 'For the others',
        text: 'A private word.',
        attachments: [
          { id: 'a1', filename: 'private.txt', mimeType: 'text/plain', size: 6, url: 'https://files.platform.test/a1' },
        ],
      })
      await minutes(2)
      expect(await received()).toEqual([])
      expect(await threads()).toEqual([])
      expect(told()).toEqual([])
      expect(await usageOf(WORKSPACE)).toEqual(before)
      expect((await usageOf('ws_other')).received).toBe(before.received + 1)
      const [row, ...more] = await received('ws_other')
      expect(more).toEqual([])
      expect(row).toMatchObject({ to: 'care@other.test', domain: 'other.test', subject: 'For the others' })
      const theirs = await store.rows('inbox_threads', { workspaceId: 'ws_other', limit: 10, offset: 0 })
      expect(theirs.map((thread) => [thread.inboxId, thread.subject])).toEqual([['inb_other', 'For the others']])
      expect((await store.get('inboxes', 'ws_other', 'inb_other'))!.forwardedAt).not.toBeNull()
      const kept = await files.get(`inbound/ws_other/${row!.id}/${inboundFileIdOf(row!.id, 0)}`)
      expect(await new Response(kept!.body).text()).toBe('secret')
      expect(await files.get(`inbound/${WORKSPACE}/${row!.id}/${inboundFileIdOf(row!.id, 0)}`)).toBeNull()
      for (const collection of ['inbound', 'inbox_emails', 'inbox_threads', 'stored_files'] as const) {
        const rows = await store.rows(collection, { workspaceId: WORKSPACE, limit: 1_000, offset: 0 })
        expect(JSON.stringify(rows)).not.toContain('For the others')
        expect(JSON.stringify(rows)).not.toContain('private.txt')
      }
    })

    test('drops mail at the shared domain that is for nobody, and keeps what is for its owner', async () => {
      const { store, linked, arrive, received } = await world(kind, { forwardingDomain: SHARED })
      await linked(SHARED)
      const nobody = await arrive({ to: `fwd-${'b'.repeat(32)}@${SHARED}`, subject: 'For nobody' })
      expect(nobody.outcome).toMatchObject({ outcome: 'ignored' })
      expect(await received()).toEqual([])
      await arrive({ to: `hello@${SHARED}`, subject: 'For its owner' })
      expect((await received()).map((row) => row.subject)).toEqual(['For its owner'])
      const everything = await store.rows('inbound', { workspaceId: 'ws_other', limit: 10, offset: 0 })
      expect(everything).toEqual([])
    })

    test('never files mail in another workspace from a domain that is not the shared one', async () => {
      const { store, linked, arrive, received } = await world(kind, { forwardingDomain: SHARED })
      await linked(DOMAIN)
      const at = `fwd-${'c'.repeat(32)}@${DOMAIN}`
      await store.put('inboxes', elsewhere({ receivingAddress: at }))
      await arrive({ to: at, subject: 'Not theirs' })
      expect(await received('ws_other')).toEqual([])
      expect((await received()).map((row) => [row.subject, row.to])).toEqual([['Not theirs', at]])
    })

    test('is the same through the Resend dialect', async () => {
      const { linked, sendsOnly, call } = await world(kind)
      await linked(DOMAIN)
      await sendsOnly(SENDS)
      const made = await call('POST', API_PATHS.DASHBOARD_RESEND_INBOXES, {
        email_address: HELP,
        name: 'Help',
        forwarding: true,
      })
      expect(made.status).toBe(201)
      expect(made.body).toEqual({ object: 'inbox', id: made.body.id })
      const path = fillPath(API_PATHS.DASHBOARD_RESEND_INBOX, { inbox: made.body.id })
      expect((await call('GET', path)).body.receiving_address).toMatch(TOKEN)
      const plain = await call('POST', API_PATHS.DASHBOARD_RESEND_INBOXES, { email_address: SUPPORT })
      const other = fillPath(API_PATHS.DASHBOARD_RESEND_INBOX, { inbox: plain.body.id })
      expect((await call('GET', other)).body.receiving_address).toBeNull()
    })
  })

  describe(`senders an inbox blocks (${kind})`, () => {
    const ready = async (over = {}) => {
      const made = await world(kind, over)
      await made.linked()
      const { body: inbox } = await made.create({ address: SUPPORT })
      const folders = async () =>
        Object.fromEntries((await made.threads()).map((thread) => [thread.subject, thread.folder]))
      return { ...made, id: inbox.id as string, folders }
    }

    test('puts new mail of a blocked address or domain into Spam', async () => {
      const { id, change, arrive, folders, inbox, call } = await ready()
      await arrive({ from: 'bot@spam.test', subject: 'Before' })
      const blocked = await change(id, { block: ['Bot@Spam.test ', '@Junk.example', 'bot@spam.test'] })
      expect(blocked.body.blocked).toEqual(['bot@spam.test', '@junk.example'])
      const senders: [string, string][] = [
        ['bot@spam.test', 'Address'],
        ['bot+offers@spam.test', 'Tagged address'],
        ['other@spam.test', 'Another address'],
        ['anyone@junk.example', 'Domain'],
        ['anyone@mail.junk.example', 'Subdomain'],
        ['anyone@notjunk.example', 'Lookalike'],
      ]
      for (const [from, subject] of senders) await arrive({ from, subject })
      expect(await folders()).toEqual({
        Before: 'inbox',
        Address: 'spam',
        'Tagged address': 'spam',
        'Another address': 'inbox',
        Domain: 'spam',
        Subdomain: 'spam',
        Lookalike: 'inbox',
      })
      expect((await inbox(id)).unread).toBe(3)
      const found = await call('GET', `${API_PATHS.DASHBOARD_THREADS}?inbox=${id}&folder=spam`)
      expect(found.body.total).toBe(4)
    })

    test('keeps an answer of a blocked sender out of the thread it answers', async () => {
      const { id, change, arrive, threads } = await ready()
      const first = await arrive({ from: 'bot@spam.test', subject: 'Deal' })
      await change(id, { block: ['bot@spam.test'] })
      await arrive({
        from: 'bot@spam.test',
        subject: 'Re: Deal',
        headers: [`In-Reply-To: ${first.messageId}`, `References: ${first.messageId}`],
      })
      const held = await threads()
      expect(held.map((thread) => [thread.subject, thread.folder, thread.emails]).toSorted()).toEqual([
        ['Deal', 'inbox', 1],
        ['Re: Deal', 'spam', 1],
      ])
    })

    test('lets a sender in again', async () => {
      const { id, change, arrive, folders, inbox } = await ready()
      await change(id, { block: ['bot@spam.test', '@junk.example'] })
      const left = await change(id, { unblock: ['bot@spam.test', 'nobody@spam.test'] })
      expect(left.body.blocked).toEqual(['@junk.example'])
      await arrive({ from: 'bot@spam.test', subject: 'Hello' })
      expect(await folders()).toEqual({ Hello: 'inbox' })
      const both = await change(id, { block: ['a@b.test'], unblock: ['a@b.test', '@junk.example'] })
      expect(both.body.blocked).toEqual(['a@b.test'])
      expect((await inbox(id)).blocked).toEqual(['a@b.test'])
    })

    test('takes addresses and domains alone, and 200 of them', async () => {
      const { id, change, inbox } = await ready()
      for (const wrong of ['spam.test', '@spam', 'Bot <bot@spam.test>', '@', '*@spam.test', '@spam.test/', '']) {
        expect((await change(id, { block: [wrong] })).status).toBe(422)
      }
      const many = Array.from({ length: 200 }, (_, at) => `bot${at}@spam.test`)
      expect((await change(id, { block: [...many, 'more@spam.test'] })).status).toBe(422)
      expect((await change(id, { block: many })).body.blocked).toHaveLength(200)
      const full = await change(id, { block: ['more@spam.test'] })
      expect(full.status).toBe(422)
      expect(full.body.error.message).toContain('200 blocked senders at most')
      expect((await change(id, { block: ['bot1@spam.test'] })).status).toBe(200)
      expect((await change(id, { block: ['@spam.test'], unblock: many })).body.blocked).toEqual(['@spam.test'])
      expect((await inbox(id)).blocked).toEqual(['@spam.test'])
    })

    test('leaves the list of an inbox out of the list of inboxes', async () => {
      const { id, change, call } = await ready()
      await change(id, { block: ['bot@spam.test'] })
      const listed = await call('GET', API_PATHS.DASHBOARD_INBOXES)
      expect(listed.body.data).toHaveLength(1)
      expect(JSON.stringify(listed.body)).not.toContain('bot@spam.test')
    })

    test('keeps both changes when two people block at once', async () => {
      const { id, change, inbox } = await ready()
      await Promise.all([
        change(id, { block: ['one@spam.test'] }),
        change(id, { block: ['two@spam.test'] }),
        change(id, { name: 'Help' }),
      ])
      const held = await inbox(id)
      expect(held.blocked.toSorted()).toEqual(['one@spam.test', 'two@spam.test'])
      expect(held.name).toBe('Help')
    })
  })

  test(`the agent leaves mail of a blocked sender alone (${kind})`, async () => {
    const { arrive, call, asked, minutes, threads, made } = await agentWorld(kind, [{ archive: true }])
    expect((await call('PATCH', inboxPath(made.id), { block: ['@spam.test'] })).status).toBe(200)
    await arrive({ from: 'bot@spam.test', subject: 'Buy now' })
    await arrive({ from: 'ada@example.com', subject: 'My order' })
    await minutes(3)
    expect(asked).toHaveLength(1)
    expect(JSON.stringify(asked)).not.toContain('Buy now')
    expect((await threads()).find((thread) => thread.subject === 'Buy now')?.folder).toBe('spam')
  })
}
