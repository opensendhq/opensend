import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { ENV, ORIGIN, SUPPORT, inboxWorld } from '#api-test/inbox-world'

process.env.VITE_PUBLIC_BACKEND_URL ??= ORIGIN
const PACKAGES = join(import.meta.dir, '../../../packages')
const { letterKeeper } = await import(join(PACKAGES, 'app/lib/dashboard-letter-keeper'))
const letters = await import(join(PACKAGES, 'app/lib/dashboard-letters'))
const { DASHBOARD_NEW_LETTER } = await import(join(PACKAGES, 'app/constants/dashboard-composer'))
const { dashboardLinks } = await import(join(PACKAGES, 'client/lib/dashboard-links'))
const { createTRPCClient } = await import(Bun.resolveSync('@trpc/client', join(PACKAGES, 'client')))

const PAUSE = 5
const RETRY = 25
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const until = async (what: string, check: () => unknown): Promise<void> => {
  for (let left = 400; left > 0; left -= 1) {
    if (await check()) return
    await wait(5)
  }
  throw new Error(`waited for ${what}`)
}
const said = (text: string) => ({ html: `<p>${text}</p>`, text })
const file = (name: string, body = 'x') => new File([body], name, { type: 'text/plain' })
const plain = (...files: File[]) => files.map((one) => ({ file: one, contentId: null }))

const desk = async () => {
  const world = inboxWorld('memory')
  await world.linked()
  const inbox = await world.inbox()
  const net = { offline: false, loses: '', breaks: '', calls: [] as string[] }
  const ask = async (address: string, init: RequestInit) => {
    const path = new URL(address).pathname.split('/trpc/')[1] ?? ''
    net.calls.push(path)
    if (net.offline) throw new TypeError('Failed to fetch')
    if (net.breaks === path) {
      const body = JSON.stringify([
        { error: { json: { message: 'no', code: -32603, data: { code: 'INTERNAL_SERVER_ERROR' } } } },
      ])
      return new Response(body, { status: 500, headers: { 'content-type': 'application/json' } })
    }
    const answer = await world.app.fetch(new Request(address, init), ENV)
    if (net.loses !== path) return answer
    net.loses = ''
    throw new TypeError('Failed to fetch')
  }
  const client = createTRPCClient({ links: dashboardLinks(ask) })
  const sits = (start: unknown = DASHBOARD_NEW_LETTER) => {
    const news = {
      begun: [] as string[],
      failed: [] as string[],
      lost: [] as string[],
      left: [] as string[],
      unread: [] as string[],
      changed: 0,
      alone: 0,
    }
    const keeper = letterKeeper({
      inboxId: inbox.id,
      start,
      pauseMs: PAUSE,
      retryMs: RETRY,
      calls: {
        create: (input: unknown) => client.drafts.create.mutate(input),
        update: (input: unknown) => client.drafts.update.mutate(input),
        read: (id: string) => client.drafts.get.query({ id }),
        send: (input: unknown) => client.drafts.send.mutate(input),
      },
      news: {
        begun: (draft: any) => news.begun.push(draft.id),
        kept: () => undefined,
        failed: (title: string) => news.failed.push(title),
        filesLost: (files: any[]) => news.lost.push(...files.map((one) => one.file.name)),
        filesLeft: (names: string[]) => news.left.push(...names),
        filesUnread: (names: string[]) => news.unread.push(...names),
        changed: () => (news.changed += 1),
        alone: () => (news.alone += 1),
      },
    })
    const saved = () => until('the draft to be saved', () => !keeper.view().unsaved)
    const holds = (kind: string) => until(kind, () => keeper.view().hold?.kind === kind)
    return { keeper, news, saved, holds, view: () => keeper.view() as any }
  }
  const drafts = async (): Promise<any[]> => (await client.drafts.list.query({ limit: 100 })).data
  const read = (id: string): Promise<any> => client.drafts.get.query({ id })
  const path = (id: string) => fillPath(API_PATHS.DASHBOARD_DRAFT, { id })
  const colleague = async (id: string, change: unknown) => {
    world.pass(1_000)
    const answer = await world.call('PATCH', path(id), change)
    expect(answer.status).toBe(200)
    return answer.body
  }
  const discard = async (id: string) => {
    expect((await world.call('DELETE', path(id))).status).toBe(200)
  }
  const sentBy = async (id: string) => {
    const answer = await world.call('POST', fillPath(API_PATHS.DASHBOARD_DRAFT_SEND, { id }), {})
    expect(answer.status).toBe(200)
    return answer.body
  }
  const arrived = async () => {
    await world.arrive()
    const [thread] = await world.threads()
    const whole = await client.threads.get.query({ id: thread!.id })
    const { data } = await client.threads.emails.query({ id: thread!.id })
    return { thread: whole as any, email: data.at(-1) as any }
  }
  const mails = () => world.api.state.emails as any[]
  return { world, net, client, sits, drafts, read, colleague, discard, sentBy, arrived, mails }
}

const full = (to = 'ada@example.com') => ({ to: [to], subject: 'Hello', ...said('one') })

describe('a letter that is written in the dashboard', () => {
  test('is one draft, begun with the first word and saved after each pause', async () => {
    const { sits, drafts, read, net } = await desk()
    const { keeper, news, saved, view } = sits()
    expect(view().unsaved).toBe(false)
    keeper.change(full())
    expect(view()).toMatchObject({ unsaved: true, state: 'unsaved', draft: null })
    await saved()
    keeper.change(said('one two'))
    keeper.change(said('one two three'))
    await saved()
    const [draft, ...others] = await drafts()
    expect(others).toEqual([])
    expect(news).toMatchObject({ begun: [draft.id], failed: [] })
    expect(await read(draft.id)).toMatchObject({ ...said('one two three'), to: ['ada@example.com'] })
    expect(net.calls.filter((path) => path === 'drafts.update')).toHaveLength(1)
    expect(view().state).toBe('saved')
  })

  test('is not begun while it is blank, and not written after it is closed', async () => {
    const { sits, drafts } = await desk()
    const { keeper, view } = sits()
    keeper.change({ subject: ' ' })
    expect(await keeper.settle()).toBe(true)
    expect(await drafts()).toEqual([])
    keeper.change(full())
    keeper.close()
    await wait(PAUSE * 4)
    expect(view().unsaved).toBe(false)
    expect(await drafts()).toEqual([])
  })

  test('is one draft too when the answer to its first save never came', async () => {
    const { sits, drafts, net } = await desk()
    const { keeper, news, saved } = sits()
    net.loses = 'drafts.create'
    keeper.change(full())
    await until('the failure', () => news.failed.length > 0)
    keeper.change(said('one more'))
    await saved()
    const all = await drafts()
    expect(all).toHaveLength(1)
    expect(all[0].snippet).toBe('one more')
    expect(news.failed).toHaveLength(1)
  })

  test('is not taken for a change of somebody else when the answer to a save never came', async () => {
    const { sits, drafts, read, net } = await desk()
    const { keeper, news, saved, view } = sits()
    keeper.change(full())
    await saved()
    net.loses = 'drafts.update'
    keeper.change(said('two'))
    await until('the failure', () => news.failed.length > 0)
    keeper.change(said('three'))
    await saved()
    expect(view().hold).toBeNull()
    const [draft] = await drafts()
    expect((await read(draft.id)).text).toBe('three')
  })

  test('says once that it is not saved, keeps trying, and is saved when the line is back', async () => {
    const { sits, drafts, net } = await desk()
    const { keeper, news, saved, view } = sits()
    net.offline = true
    keeper.change(full())
    await until('a few tries', () => net.calls.length >= 3)
    expect(news.failed).toEqual(['Draft not saved'])
    expect(view()).toMatchObject({ unsaved: true, state: 'failed' })
    expect(await keeper.settle()).toBe(false)
    expect(news.failed).toHaveLength(2)
    net.offline = false
    await saved()
    expect(view()).toMatchObject({ state: 'saved', failure: null })
    expect(await drafts()).toHaveLength(1)
  })

  test('is begun under another key when the server broke twice', async () => {
    const { sits, drafts, net } = await desk()
    const { keeper, saved } = sits()
    net.breaks = 'drafts.create'
    keeper.change(full())
    await until('a few tries', () => net.calls.length >= 3)
    net.breaks = ''
    await saved()
    expect(await drafts()).toHaveLength(1)
  })
})

describe('the files of a letter', () => {
  test('follow its text, and one whose upload had no answer is attached once', async () => {
    const { sits, drafts, read, net } = await desk()
    const { keeper, news, saved } = sits()
    keeper.change(full())
    keeper.attach(plain(file('a.txt', 'aa')))
    await saved()
    net.loses = 'drafts.update'
    keeper.attach(plain(file('b.txt', 'bbb')))
    await until('the failure', () => news.failed.length > 0)
    await saved()
    const [draft] = await drafts()
    const names = (await read(draft.id)).attachments.map((held: any) => held.filename)
    expect(names).toEqual(['a.txt', 'b.txt'])
  })

  test('begin a draft that says nothing yet', async () => {
    const { sits, drafts } = await desk()
    const { keeper, saved, view } = sits()
    keeper.attach(plain(file('a.txt')))
    await saved()
    expect(await drafts()).toHaveLength(1)
    expect(view().draft.attachments).toHaveLength(1)
  })

  test('are dropped and named when they cannot be taken, and the letter waits once', async () => {
    const { sits, world, mails } = await desk()
    const { keeper, news, saved, view } = sits()
    keeper.change(full())
    await saved()
    const unread = file('moved.txt')
    unread.arrayBuffer = () => Promise.reject(new DOMException('gone', 'NotReadableError'))
    keeper.attach(plain(unread, file('kept.txt')))
    expect(await keeper.send()).toBeNull()
    expect(news).toMatchObject({ unread: ['moved.txt'], lost: ['moved.txt'] })
    expect(mails()).toHaveLength(0)
    const put = world.files.put
    world.files.put = () => Promise.reject(new Error('no room'))
    keeper.attach(plain(file('late.txt')))
    await until('the failure', () => news.failed.length > 0)
    expect(view().coming).toHaveLength(1)
    await keeper.drop(view().coming[0].key)
    world.files.put = put
    expect(view()).toMatchObject({ coming: [], unsaved: false })
    expect(await keeper.send()).toEqual(['ada@example.com'])
    expect(mails()).toHaveLength(1)
  })

  test('are taken off again, one that is on its way too', async () => {
    const { sits, read } = await desk()
    const { keeper, saved, view } = sits()
    keeper.change(full())
    await saved()
    keeper.attach(plain(file('a.txt')))
    await keeper.drop(view().coming[0].key)
    expect((await read(view().draft.id)).attachments).toEqual([])
    keeper.attach(plain(file('b.txt')))
    await saved()
    await keeper.detach([view().draft.attachments[0].id])
    expect((await read(view().draft.id)).attachments).toEqual([])
  })
})

describe('a draft that somebody else changed', () => {
  const both = async () => {
    const at = await desk()
    const mine = at.sits()
    mine.keeper.change(full())
    await mine.saved()
    return { ...at, ...mine, id: mine.view().draft.id as string }
  }

  test('is shown as it is now when nothing was typed here', async () => {
    const { keeper, colleague, view, id } = await both()
    keeper.seen(await colleague(id, { text: 'theirs', html: null }))
    expect(view()).toMatchObject({ hold: null, unsaved: false })
    expect(view().letter).toMatchObject({ text: 'theirs', html: '' })
  })

  test('is not written over: both are asked about', async () => {
    const { keeper, colleague, read, holds, view, id } = await both()
    await colleague(id, { text: 'theirs', html: null })
    keeper.change(said('mine'))
    await holds('changed')
    expect((await read(id)).text).toBe('theirs')
    expect(view().letter.text).toBe('mine')
    expect(await keeper.settle()).toBe(false)
    expect(await keeper.send()).toBeNull()
    keeper.change(said('mine too'))
    await keeper.keepMine()
    expect(view()).toMatchObject({ hold: null, unsaved: false, busy: false })
    expect((await read(id)).text).toBe('mine too')
  })

  test('is taken in place of what was typed here, for whoever says so', async () => {
    const { keeper, colleague, read, holds, view, id } = await both()
    await colleague(id, { text: 'theirs', html: null })
    keeper.change(said('mine'))
    await holds('changed')
    keeper.seen(await colleague(id, { text: 'theirs again' }))
    keeper.takeTheirs()
    expect(view()).toMatchObject({ hold: null, unsaved: false })
    expect(view().letter.text).toBe('theirs again')
    expect((await read(id)).text).toBe('theirs again')
  })

  test('is not sent before it was read again', async () => {
    const { keeper, colleague, news, view, mails, id } = await both()
    await colleague(id, { text: 'theirs', html: null })
    expect(await keeper.send()).toBeNull()
    expect(news.changed).toBe(1)
    expect(view().letter.text).toBe('theirs')
    await colleague(id, { attachments: [{ filename: 'c.txt', content: btoa('c') }] })
    expect(await keeper.send()).toBeNull()
    expect(news.changed).toBe(2)
    expect(mails()).toHaveLength(0)
    expect(await keeper.send()).toEqual(['ada@example.com'])
    expect(mails()).toHaveLength(1)
  })

  test('can be kept after it was discarded, with the files that were picked here', async () => {
    const { keeper, colleague, discard, drafts, read, saved, holds, news, view, id } = await both()
    keeper.attach(plain(file('a.txt')))
    keeper.attach([{ file: file('p.png'), contentId: 'picture-1' }])
    keeper.change(said('see <img src="cid:picture-1"> and <img src="cid:picture-2" alt="a > b">'))
    await saved()
    const { attachments } = await read(id)
    await colleague(id, {
      attachments: [
        ...attachments.map((held: any) => ({ id: held.id })),
        { filename: 'c.txt', content: btoa('c') },
      ],
    })
    keeper.seen(await read(id))
    await discard(id)
    keeper.vanished('draft_other')
    expect(view().hold).toBeNull()
    keeper.vanished(id)
    await holds('gone')
    expect(view().unsaved).toBe(true)
    await keeper.keepMine()
    const [draft, ...others] = await drafts()
    expect(others).toEqual([])
    const now = await read(draft.id)
    expect(now.attachments.map((held: any) => held.filename)).toEqual(['a.txt', 'p.png'])
    expect(now.html).toBe('<p>see <img src="cid:picture-1"> and </p>')
    expect(news.left).toEqual(['c.txt'])
    expect(view()).toMatchObject({ hold: null, unsaved: false })
  })

  test('that was only read here is not asked about once it is discarded', async () => {
    const { sits, read, discard, id } = await both()
    const reader = sits(letters.startOfDraft(await read(id)))
    await discard(id)
    reader.keeper.vanished(id)
    expect(reader.view()).toMatchObject({ unsaved: false })
    expect(reader.view().hold.kind).toBe('gone')
  })

  test('and sent it: what was typed since can still become a draft', async () => {
    const { keeper, sentBy, drafts, read, holds, view, id } = await both()
    await sentBy(id)
    keeper.change(said('one more thing'))
    await holds('sent')
    expect(view().unsaved).toBe(true)
    await keeper.keepMine()
    const [draft] = await drafts()
    expect(draft.id).not.toBe(id)
    expect((await read(draft.id)).text).toBe('one more thing')
  })
})

describe('a reply', () => {
  test('that somebody else began is theirs until a person decides', async () => {
    const { sits, arrived, client, read, drafts } = await desk()
    const { thread, email } = await arrived()
    const theirs: any = await client.drafts.create.mutate({
      email: email.id,
      kind: 'reply',
      text: 'theirs',
      attachments: [{ filename: 't.txt', content: btoa('t') }],
    })
    const start = letters.startOfReply(email, thread.subject, SUPPORT, false)
    const reads = sits(start)
    reads.keeper.change(said('mine'))
    await reads.holds('rival')
    expect((await read(theirs.id)).text).toBe('theirs')
    reads.keeper.takeTheirs()
    expect(reads.view()).toMatchObject({ hold: null, unsaved: false })
    expect(reads.view().letter.text).toBe('theirs')
    expect(reads.news.begun).toEqual([theirs.id])
    const writes = sits(start)
    writes.keeper.change(said('mine'))
    writes.keeper.attach(plain(file('m.txt')))
    await writes.holds('rival')
    await writes.keeper.keepMine()
    const now = await read(theirs.id)
    expect(now.text).toBe('mine')
    expect(now.attachments.map((held: any) => held.filename)).toEqual(['m.txt'])
    expect(await drafts()).toHaveLength(1)
    expect(writes.view()).toMatchObject({ hold: null, unsaved: false })
  })

  test('to an email that is gone becomes an email of its own', async () => {
    const { sits, arrived, world, drafts, read } = await desk()
    const { thread, email } = await arrived()
    const { keeper, news, saved, view } = sits(
      letters.startOfReply(email, thread.subject, SUPPORT, false),
    )
    const gone = fillPath(API_PATHS.DASHBOARD_THREAD, { id: thread.id })
    expect((await world.call('DELETE', gone)).status).toBe(200)
    keeper.change(said('still here'))
    await saved()
    const [draft] = await drafts()
    expect(await read(draft.id)).toMatchObject({
      kind: 'new',
      threadId: null,
      to: ['grace@sender.test'],
      subject: 'Re: Where is my order?',
      text: 'still here',
    })
    expect(news).toMatchObject({ alone: 1, failed: [] })
    expect(view().kind).toBe('new')
  })

  test('that forwards keeps whether the files of the email go along', async () => {
    const { sits, read, arrived } = await desk()
    const { thread, email } = await arrived()
    const first = sits(letters.startOfForward(email, thread.subject))
    first.keeper.change({ to: ['bo@example.com'], withFiles: false, ...said('See below') })
    await first.saved()
    const { id } = first.view().draft
    expect(await read(id)).toMatchObject({ kind: 'forward', withFiles: false })
    const again = sits(letters.startOfDraft(await read(id)))
    expect(again.view().letter.withFiles).toBe(false)
    again.keeper.change({ withFiles: true })
    await again.saved()
    expect(await read(id)).toMatchObject({ withFiles: true, text: 'See below' })
  })

  test('to everybody adds who is missing and leaves the others as they are', async () => {
    const { sits, read } = await desk()
    const { keeper, saved, view } = sits()
    keeper.change({ ...full(), cc: ['linus@example.org'] })
    keeper.join({ to: ['ada@example.com', 'grace@example.com'], cc: ['LINUS@example.org'] })
    await saved()
    expect(await read(view().draft.id)).toMatchObject({
      to: ['ada@example.com', 'grace@example.com'],
      cc: ['linus@example.org'],
    })
  })
})

describe('sending a letter', () => {
  test('saves it first, and sends it once however the answer gets lost', async () => {
    const { sits, net, mails } = await desk()
    const { keeper, news, view } = sits()
    keeper.change(full())
    net.loses = 'drafts.send'
    expect(await keeper.send()).toEqual(['ada@example.com'])
    expect(mails()).toHaveLength(1)
    expect(news.failed).toEqual([])
    expect(view()).toMatchObject({ unsaved: false, sending: false })
  })

  test('says why it did not leave, and does it at the next try', async () => {
    const { sits, net, mails } = await desk()
    const { keeper, news, saved, view } = sits()
    keeper.change(full())
    await saved()
    net.offline = true
    expect(await keeper.send()).toBeNull()
    expect(news.failed).toEqual(['Email not sent'])
    expect(view()).toMatchObject({ sending: false, hold: null })
    net.offline = false
    expect(await keeper.send()).toEqual(['ada@example.com'])
    expect(mails()).toHaveLength(1)
  })

  test('takes a picture along only while the text shows it', async () => {
    const { sits, read, mails } = await desk()
    const { keeper, saved, view } = sits()
    keeper.attach([{ file: file('p.png'), contentId: 'picture-1' }])
    keeper.change({ ...full(), html: '<p>one <img src="cid:picture-1"></p>' })
    await saved()
    keeper.change(said('one'))
    const id = view().draft.id
    expect(await keeper.send()).toEqual(['ada@example.com'])
    expect(mails()).toHaveLength(1)
    expect((await read(id)).attachments).toEqual([])
  })
})
