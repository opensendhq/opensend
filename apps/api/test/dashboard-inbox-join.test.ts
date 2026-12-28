import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_SANDBOX_OUTCOMES } from '#api/constants/dashboard-sets'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { HOUR, inboxWorld, STORES, SUPPORT, WORKSPACE } from '#api-test/inbox-world'

const DAY = 24 * HOUR

const MOVED = [
  'inbox.thread.created',
  'inbox.email.received',
  'inbox.email.sent',
]

describe.each(Object.keys(STORES))('an email that joins its inbox on the %s store', (kind) => {
  test('opens a thread for the first email, unread and in Inbox', async () => {
    const { linked, inbox, arrive, threads, emailsOf, store, clock } = inboxWorld(kind)
    await linked()
    const { id } = await inbox()
    const { outcome } = await arrive()
    expect(outcome).toEqual({ outcome: 'accepted' })
    const [thread, ...more] = await threads()
    expect(more).toEqual([])
    expect(thread).toMatchObject({
      inboxId: id,
      folder: 'inbox',
      shelf: `${id}/inbox`,
      waiting: id,
      read: 'no',
      subject: 'Where is my order?',
      from: 'Grace <grace@sender.test>',
      to: [SUPPORT],
      people: ['Grace <grace@sender.test>'],
      emails: 1,
      snippet: 'It has not come yet.',
      dueAt: null,
    })
    const [email] = await emailsOf(thread!.id)
    expect(email).toMatchObject({ direction: 'inbound', step: null, dueAt: null, spam: false })
    expect(thread!.lastEmailId).toBe(email!.id)
    const kept = await store.get('inboxes', WORKSPACE, id)
    expect(kept?.lastReceivedAt).toBe(clock.now)
    expect(kept?.editedAt).toBe(clock.now)
  })

  test('leaves mail to an address with no inbox alone', async () => {
    const { linked, inbox, arrive, threads } = inboxWorld(kind)
    await linked()
    await inbox()
    await arrive({ to: 'sales@in.acme.test' })
    expect(await threads()).toEqual([])
  })

  test('follows the References of an answer to the thread that holds them', async () => {
    const { linked, inbox, arrive, threads, pass } = inboxWorld(kind)
    await linked()
    await inbox()
    const { messageId } = await arrive()
    pass(HOUR)
    await arrive({
      subject: 'Something else entirely',
      text: 'And another thing.',
      from: 'ada@other.test',
      fromName: 'Ada',
      headers: [
        `In-Reply-To: ${messageId}`,
        `References: <older@sender.test> ${messageId}`,
        'Reply-To: Desk <desk@other.test>',
        `To: Support <${SUPPORT}>, lin@other.test`,
        'Cc: Bo <bo@other.test>',
      ],
    })
    const [thread, ...more] = await threads()
    expect(more).toEqual([])
    expect(thread).toMatchObject({
      emails: 2,
      subject: 'Where is my order?',
      from: 'Ada <ada@other.test>',
      snippet: 'And another thing.',
      cc: ['Bo <bo@other.test>'],
    })
    expect(thread!.to).toEqual([`Support <${SUPPORT}>`, 'lin@other.test'])
    expect(thread!.people).toEqual([
      'Grace <grace@sender.test>',
      'Ada <ada@other.test>',
      'lin@other.test',
      'Bo <bo@other.test>',
    ])
    expect(thread!.createdAt - thread!.startedAt).toBe(HOUR)
  })

  test('keeps the reply address and the headers of the email', async () => {
    const { linked, inbox, arrive, threads, emailsOf } = inboxWorld(kind)
    await linked()
    await inbox()
    await arrive({
      headers: ['Reply-To: =?UTF-8?Q?Jos=C3=A9?= <jose@visitor.test>', `To: ${SUPPORT}`],
    })
    const [thread] = await threads()
    const [email] = await emailsOf(thread!.id)
    expect(email).toMatchObject({ replyTo: ['José <jose@visitor.test>'], references: [], headersAt: null })
  })

  test('joins an answer with no usable header by its subject and its sender', async () => {
    const { linked, inbox, arrive, threads, pass } = inboxWorld(kind)
    await linked()
    await inbox()
    await arrive()
    pass(HOUR)
    await arrive({ subject: 'Re: Where is my order?', text: 'Hello?' })
    pass(HOUR)
    await arrive({ subject: 'Re: Where is my order?', from: 'mallory@else.test', fromName: null })
    pass(HOUR)
    await arrive({ subject: 'Where is my order?', text: 'A new one.' })
    const held = await threads()
    expect(held.map((thread) => thread.emails).sort()).toEqual([1, 1, 2])
  })

  test('never joins a thread of another inbox', async () => {
    const { linked, inbox, arrive, threads } = inboxWorld(kind)
    await linked()
    await inbox()
    const sales = await inbox({ address: 'sales@in.acme.test' })
    const { messageId } = await arrive()
    await arrive({ to: 'sales@in.acme.test', headers: [`In-Reply-To: ${messageId}`], subject: 'Re: Where is my order?' })
    const held = await threads()
    expect(held).toHaveLength(2)
    expect(held.filter((thread) => thread.inboxId === sales.id)).toHaveLength(1)
  })

  test('puts spam in a thread of its own, away from Inbox', async () => {
    const { linked, inbox, arrive, threads, store } = inboxWorld(kind)
    await linked()
    const { id } = await inbox()
    const { messageId } = await arrive()
    const before = (await store.get('inboxes', WORKSPACE, id))?.lastReceivedAt
    await arrive({ spam: true, headers: [`In-Reply-To: ${messageId}`] })
    const held = await threads()
    expect(held).toHaveLength(2)
    expect(held.map((thread) => thread.folder).sort()).toEqual(['inbox', 'spam'])
    expect(held.find((thread) => thread.folder === 'spam')?.waiting).toBeNull()
    expect((await store.get('inboxes', WORKSPACE, id))?.lastReceivedAt).toBe(before!)
  })

  test('brings an archived or trashed thread back when an answer comes', async () => {
    const { linked, inbox, arrive, threads, store, pass, clock } = inboxWorld(kind)
    await linked()
    await inbox()
    const { messageId } = await arrive()
    const [thread] = await threads()
    for (const folder of ['archive', 'trash'] as const) {
      await store.replace('inbox_threads', {
        ...thread!,
        folder,
        shelf: `${thread!.inboxId}/${folder}`,
        read: 'yes',
        waiting: null,
        readUpTo: clock.now,
        dueAt: folder === 'trash' ? clock.now + 30 * DAY : null,
      })
      pass(HOUR)
      await arrive({ headers: [`In-Reply-To: ${messageId}`] })
      const [now] = await threads()
      expect(now).toMatchObject({ folder: 'inbox', read: 'no', waiting: thread!.inboxId, dueAt: null })
    }
  })

  test('waits for headers that cannot be read yet, and joins a minute later', async () => {
    const { linked, inbox, arrive, threads, minutes, pass } = inboxWorld(kind)
    await linked()
    await inbox()
    const { messageId } = await arrive()
    pass(HOUR)
    const { found } = await arrive({
      subject: 'Unrelated',
      headers: [`In-Reply-To: ${messageId}`],
      lost: true,
    })
    expect((await threads()).map((thread) => thread.emails)).toEqual([1])
    found()
    await minutes()
    expect((await threads()).map((thread) => thread.emails)).toEqual([2])
    await minutes(3)
    expect((await threads()).map((thread) => thread.emails)).toEqual([2])
  })

  test('joins without its headers once they stay out of reach', async () => {
    const { linked, inbox, arrive, threads, minutes, hooked, told } = inboxWorld(kind)
    await linked()
    await inbox()
    await hooked(MOVED)
    await arrive({ headers: ['Cc: bo@other.test'], lost: true })
    expect(await threads()).toEqual([])
    await minutes(8)
    const [thread, ...more] = await threads()
    expect(more).toEqual([])
    expect(thread).toMatchObject({ emails: 1, cc: [], to: [SUPPORT], folder: 'inbox' })
    expect(told('inbox.email.received')).toHaveLength(1)
  })

  test('tells the webhooks what happened, once', async () => {
    const { linked, inbox, arrive, hooked, told } = inboxWorld(kind)
    await linked()
    const { id } = await inbox()
    await hooked(MOVED)
    await arrive({}, 'evt_same')
    await arrive({}, 'evt_same')
    expect(told().map((body) => body.type).sort()).toEqual([
      'inbox.email.received',
      'inbox.thread.created',
    ])
    const [received] = told('inbox.email.received')
    expect(received.data).toMatchObject({
      source: 'system',
      inboxId: id,
      thread: { folder: 'inbox', read: false, emails: 1 },
      email: { direction: 'inbound', from: 'Grace <grace@sender.test>', read: false },
    })
    expect(received.data.email.text).toBeUndefined()
    expect(received.data.threadId).toBe(received.data.thread.id)
    expect(received.data.emailId).toBe(received.data.email.id)
  })

  test('takes the mail an address sends into its inbox', async () => {
    const { linked, inbox, call, threads, emailsOf, arrive, pass, hooked, told, clock } = inboxWorld(kind)
    await linked()
    await inbox()
    await hooked(MOVED)
    const sent = await call('POST', API_PATHS.DASHBOARD_EMAILS, {
      from: `Support <${SUPPORT}>`,
      to: ['grace@sender.test'],
      subject: 'Your order is on its way',
      text: 'It left today.',
    })
    expect(sent.status).toBe(200)
    const [thread] = await threads()
    expect(thread).toMatchObject({ folder: 'sent', read: 'yes', waiting: null, emails: 1 })
    expect(thread).toMatchObject({ sentIn: thread!.inboxId, lastSentAt: clock.now, lastArrivedAt: null })
    expect((await emailsOf(thread!.id))[0]).toMatchObject({ id: sent.body.id, direction: 'outbound' })
    expect(told().map((body) => body.type).sort()).toEqual(['inbox.email.sent', 'inbox.thread.created'])
    pass(HOUR)
    await arrive({ subject: 'Re: Your order is on its way', text: 'Thank you!' })
    const [now, ...more] = await threads()
    expect(more).toEqual([])
    expect(now).toMatchObject({ emails: 2, folder: 'inbox', read: 'no' })
    expect(now).toMatchObject({ sentIn: now!.inboxId, lastSentAt: clock.now - HOUR, lastArrivedAt: clock.now })
    expect(told('inbox.thread.created')).toHaveLength(1)
  })

  test('keeps test mail and mail to the inbox itself out', async () => {
    const { linked, inbox, call, threads } = inboxWorld(kind)
    await linked()
    await inbox()
    for (const to of [dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.DELIVERED), SUPPORT]) {
      await call('POST', API_PATHS.DASHBOARD_EMAILS, {
        from: SUPPORT,
        to: [to],
        subject: 'Hello',
        text: 'Hello.',
      })
    }
    expect(await threads()).toEqual([])
  })
})
