import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ORIGIN = 'http://localhost'
const WORKSPACE = 'ws_demo'
const API = 'https://api.opensend.test'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  API_URL: API,
  AUTH_SECRET: 'a secret that is long enough to seal with',
}
const FILES = `${API}${fillPath(API_PATHS.DASHBOARD_FILE, { key: '' })}`
const ONE_CLICK = 'List-Unsubscribe=One-Click'
const REASONS = ['too_many_emails', 'not_for_me', 'never_signed_up', 'other']
const LABELS = ['I get too many emails', 'The content is not for me', 'I never signed up', 'Something else']

const webpOf = (width: number, height: number): Uint8Array => {
  const bits = (width - 1) | ((height - 1) << 14)
  const body = [0x2f, bits & 0xff, (bits >> 8) & 0xff, (bits >> 16) & 0xff, (bits >> 24) & 0xff]
  const padded = body.length % 2 === 0 ? body : [...body, 0]
  const le = (value: number) => [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff]
  const text = (value: string) => [...value].map((letter) => letter.charCodeAt(0))
  return Uint8Array.from([
    ...text('RIFF'),
    ...le(4 + 8 + padded.length),
    ...text('WEBP'),
    ...text('VP8L'),
    ...le(body.length),
    ...padded,
  ])
}

const PICTURE = btoa(String.fromCharCode(...webpOf(64, 64)))

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const world = (apiUrl: string = API) => {
  const store = makeStore()
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    apiUrl,
    files: memoryFiles(),
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => null,
  })
  const call = async (method: string, path: string, body?: unknown) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: body === undefined ? {} : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
      ENV,
    )
    return { status: answer.status, body: (await answer.json()) as any }
  }
  const page = async (method: string, path: string, form?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${path}`, {
        method,
        headers: form === undefined ? {} : { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
      }),
      ENV,
    )
    return { status: answer.status, html: await answer.text() }
  }
  const linkOf = async (contactId: string, topicId: string | null = null) =>
    fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, {
      token: await unsubscribeTokenOf(ports, WORKSPACE, contactId, topicId),
    })
  const person = async (email: string, extra: Record<string, unknown> = {}) => {
    const made = await call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, ...extra })
    expect(made.status).toBe(200)
    return made.body
  }
  const one = async (id: string) => (await call('GET', fillPath(API_PATHS.DASHBOARD_CONTACT, { id }))).body
  const setPage = async (change: Record<string, unknown>) => {
    const held = (await call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.unsubscribePage
    const saved = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, {
      unsubscribePage: { ...held, ...change },
    })
    expect(saved.status).toBe(200)
    return saved.body
  }
  return { store, ports, call, page, linkOf, person, one, setPage }
}

describe.each(Object.keys(STORES))('the unsubscribe page on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('asks first in the look of the workspace, and a visit changes nothing', async () => {
    const { page, linkOf, person, one, setPage } = world()
    const ada = await person('ada@example.com')
    const link = await linkOf(ada.id)
    const asked = await page('GET', link)
    expect(asked.status).toBe(200)
    expect(asked.html).toContain('<header><span>Acme Mail</span></header>')
    expect(asked.html).toContain('<h1>Unsubscribe from this list?</h1>')
    expect(asked.html).toContain('<form method="post"><button type="submit">Unsubscribe</button></form>')
    expect(asked.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(asked.html).toContain('button{background:#0a0a0b}')
    expect(asked.html).not.toContain('<img')
    expect((await one(ada.id)).status).toBe('subscribed')

    await setPage({ accent: '#30a46c', showLogo: false })
    const plain = await page('GET', link)
    expect(plain.html).toContain('button{background:#30a46c}')
    expect(plain.html).toContain('input{accent-color:#30a46c}')
    expect(plain.html).not.toContain('<header>')
    expect(plain.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect((await one(ada.id)).status).toBe('subscribed')
  })

  test('the page after unsubscribing carries the words, the reasons and the button of the workspace', async () => {
    const { page, linkOf, person, one, setPage } = world()
    const ada = await person('ada@example.com')
    const link = await linkOf(ada.id)
    const done = await page('POST', link)
    expect(done.status).toBe(200)
    expect(done.html).toContain('<title>You are unsubscribed</title>')
    expect(done.html).toContain('<h1>You are unsubscribed</h1>')
    expect(done.html).toContain(
      '<p>You will not get any more emails from this list. It can take a day to reach every sender.</p>',
    )
    expect(done.html).toContain('<legend>Why did you unsubscribe?</legend>')
    REASONS.forEach((reason, index) => {
      expect(done.html).toContain(
        `<input type="radio" name="reason" value="${reason}" required><span>${LABELS[index]}</span>`,
      )
    })
    expect(done.html).toContain('<button type="submit" name="action" value="reason">Send</button>')
    expect(done.html).toContain('<button type="submit" name="action" value="subscribe">Subscribe again</button>')
    expect(done.html).toContain('label.reason:has(input:checked){border-color:#0a0a0b}')
    expect(done.html).toContain('<header><span>Acme Mail</span></header>')
    expect(done.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(await one(ada.id)).toMatchObject({ status: 'unsubscribed', unsubscribeReason: null })

    await setPage({ title: 'Sorry to see you go', message: '', button: '', askReason: false, accent: '#e5484d' })
    const bare = await page('POST', link)
    expect(bare.html).toContain('<h1>Sorry to see you go</h1>')
    expect(bare.html).not.toContain('<p>')
    expect(bare.html).not.toContain('<fieldset>')
    expect(bare.html).not.toContain('value="reason"')
    expect(bare.html).not.toContain('value="subscribe"')
    expect(bare.html).not.toContain('<form')
    expect(bare.html).toContain('button{background:#e5484d}')
    expect(bare.html).toContain('<footer>Sent by Acme Mail</footer>')
    const thanked = await page('POST', link, 'action=reason&reason=other')
    expect(thanked.html).toContain('<h1>Thanks for telling us</h1>')
    expect(thanked.html).not.toContain('value="subscribe"')
  })

  test('keeps the reason a reader picks, ignores any other answer, and subscribing again clears it', async () => {
    const { page, linkOf, person, one } = world()
    const ada = await person('ada@example.com')
    const link = await linkOf(ada.id)
    await page('POST', link)

    const thanked = await page('POST', link, 'action=reason&reason=never_signed_up')
    expect(thanked.status).toBe(200)
    expect(thanked.html).toContain('<h1>Thanks for telling us</h1>')
    expect(thanked.html).toContain('<p>You stay unsubscribed.</p>')
    expect(thanked.html).toContain('value="subscribe">Subscribe again</button>')
    expect(thanked.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(await one(ada.id)).toMatchObject({ status: 'unsubscribed', unsubscribeReason: 'never_signed_up' })

    for (const form of ['action=reason&reason=spam', 'action=reason', 'action=reason&reason=TOO_MANY_EMAILS']) {
      expect((await page('POST', link, form)).html).toContain('<h1>Thanks for telling us</h1>')
      expect((await one(ada.id)).unsubscribeReason).toBe('never_signed_up')
    }
    await page('POST', link, 'action=reason&reason=too_many_emails')
    expect((await one(ada.id)).unsubscribeReason).toBe('too_many_emails')

    const back = await page('POST', link, 'action=subscribe')
    expect(back.status).toBe(200)
    expect(back.html).toContain('<h1>You are subscribed again</h1>')
    expect(back.html).toContain('<p>You will get emails from this list again.</p>')
    expect(back.html).toContain('<button type="submit" name="action" value="all">Unsubscribe</button>')
    expect(back.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(await one(ada.id)).toMatchObject({ status: 'subscribed', unsubscribedAt: null, unsubscribeReason: null })

    const late = await page('POST', link, 'action=reason&reason=other')
    expect(late.html).toContain('<h1>You are subscribed again</h1>')
    expect(await one(ada.id)).toMatchObject({ status: 'subscribed', unsubscribeReason: null })

    const again = await page('POST', link, 'action=all')
    expect(again.html).toContain('<h1>You are unsubscribed</h1>')
    expect(await one(ada.id)).toMatchObject({ status: 'unsubscribed', unsubscribeReason: null })
  })

  test('a mail app, the API and the dashboard unsubscribe with no reason, and only subscribing again clears one', async () => {
    const { call, page, linkOf, person, one } = world()
    const ada = await person('ada@example.com')
    const grace = await person('grace@example.com')
    const linus = await person('linus@example.com', { status: 'unsubscribed' })
    expect(linus.unsubscribeReason).toBeNull()
    expect(ada.unsubscribeReason).toBeNull()

    expect((await page('POST', await linkOf(ada.id), ONE_CLICK)).status).toBe(200)
    expect(await one(ada.id)).toMatchObject({ status: 'unsubscribed', unsubscribeReason: null })

    const path = fillPath(API_PATHS.DASHBOARD_CONTACT, { id: grace.id })
    const off = await call('PATCH', path, { status: 'unsubscribed' })
    expect(off.body).toMatchObject({ status: 'unsubscribed', unsubscribeReason: null })

    await page('POST', await linkOf(grace.id), 'action=reason&reason=not_for_me')
    expect((await call('PATCH', path, { firstName: 'Grace' })).body).toMatchObject({
      status: 'unsubscribed',
      unsubscribeReason: 'not_for_me',
    })
    await page('POST', await linkOf(grace.id), ONE_CLICK)
    expect((await one(grace.id)).unsubscribeReason).toBe('not_for_me')
    const listed = await call('GET', `${API_PATHS.DASHBOARD_CONTACTS}?status=unsubscribed`)
    expect(listed.body.data.find((each: any) => each.id === grace.id).unsubscribeReason).toBe('not_for_me')
    expect((await call('PATCH', path, { status: 'subscribed' })).body).toMatchObject({
      status: 'subscribed',
      unsubscribeReason: null,
    })
  })

  test('subscribing again raises contact.subscribed once, through the row writer, and leaves every topic as it was', async () => {
    const { call, page, linkOf, person, one, store } = world()
    const news = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product news' })).body
    const deals = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Deals', defaultSubscription: 'opt_out', visibility: 'private' })).body
    const readers = (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name: 'Readers' })).body
    const chosen = { [news.id]: 'opt_out', [deals.id]: 'opt_in' }
    const ada = await person('ada@example.com', { audienceIds: [readers.id], topics: chosen })
    const grace = await person('grace@example.com', { audienceIds: [readers.id] })
    const made = await call('POST', API_PATHS.DASHBOARD_AUTOMATIONS, {
      name: 'Welcome back',
      trigger: { kind: 'event', event: 'contact.subscribed' },
      steps: [{ id: 'mark', kind: 'update_contact', properties: { came_back: 'yes' } }],
    })
    expect(made.status).toBe(200)
    const published = await call('POST', fillPath(API_PATHS.DASHBOARD_AUTOMATION_PUBLISH, { id: made.body.id }))
    expect(published.body.status).toBe('active')
    const runs = async () =>
      (await call('GET', fillPath(API_PATHS.DASHBOARD_RUNS, { automationId: made.body.id }))).body.data as any[]
    const counts = async () => {
      const audience = await store.get('audiences', WORKSPACE, readers.id)
      return { subscribed: audience?.subscribed, unsubscribed: audience?.unsubscribed }
    }

    const link = await linkOf(ada.id, news.id)
    const topics = await page('GET', link)
    expect(topics.html).toContain('<main class="list">')
    expect(topics.html).toContain('<header><span>Acme Mail</span></header>')
    expect(topics.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(topics.html).toContain('button{background:#0a0a0b}')
    const out = await page('POST', link, 'action=all')
    expect(out.html).toContain('<h1>You are unsubscribed</h1>')
    expect(out.html).toContain('value="subscribe">Subscribe again</button>')
    expect(await counts()).toEqual({ subscribed: 1, unsubscribed: 1 })
    expect(await runs()).toHaveLength(0)

    const back = await page('POST', link, 'action=subscribe')
    expect(back.html).toContain('<h1>You are subscribed again</h1>')
    expect(await one(ada.id)).toMatchObject({ status: 'subscribed', topics: chosen, unsubscribeReason: null })
    expect(await counts()).toEqual({ subscribed: 2, unsubscribed: 0 })
    const started = await runs()
    expect(started).toHaveLength(1)
    expect(started[0]).toMatchObject({ source: 'contact.subscribed', contactId: ada.id })
    expect((await one(ada.id)).properties.came_back).toBe('yes')

    await page('POST', link, 'action=subscribe')
    const never = await page('POST', await linkOf(grace.id), 'action=subscribe')
    expect(never.status).toBe(200)
    expect(never.html).toContain('<h1>You are subscribed again</h1>')
    expect(await one(grace.id)).toMatchObject({ status: 'subscribed', topics: {} })
    expect(await runs()).toHaveLength(1)
    expect(await counts()).toEqual({ subscribed: 2, unsubscribed: 0 })
    expect((await one(ada.id)).topics).toEqual(chosen)
  })

  test('every page behind the link wears the look, and a link that does not work wears none', async () => {
    const { call, page, linkOf, person, one } = world()
    const news = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Product news' })).body
    const ada = await person('ada@example.com')
    const link = await linkOf(ada.id, news.id)

    const saved = await page('POST', link, `action=save&topic=${news.id}`)
    expect(saved.html).toContain('<h1>Saved</h1>')
    expect(saved.html).toContain('<header><span>Acme Mail</span></header>')
    expect(saved.html).toContain('<footer>Sent by Acme Mail</footer>')
    const left = await page('POST', link, ONE_CLICK)
    expect(left.html).toContain('<p>You will not get Product news from us any more.</p>')
    expect(left.html).toContain('<header><span>Acme Mail</span></header>')
    expect(left.html).toContain('<footer>Sent by Acme Mail</footer>')
    expect(await one(ada.id)).toMatchObject({ status: 'subscribed', unsubscribeReason: null })

    await page('POST', link, 'action=all')
    for (const form of ['action=subscribe', 'action=reason&reason=other', undefined]) {
      const forged = await page('POST', `${link}x`, form)
      expect(forged.status).toBe(404)
      expect(forged.html).toContain('<h1>This link is not valid any more</h1>')
      expect(forged.html).not.toContain('<footer>')
      expect(forged.html).not.toContain('<header>')
      expect(forged.html).not.toContain('Acme Mail')
    }
    const stranger = await page('POST', await linkOf('con_nobody'), 'action=subscribe')
    expect(stranger.status).toBe(404)
    expect((await page('GET', await linkOf('con_nobody'))).status).toBe(404)
    expect(await one(ada.id)).toMatchObject({ status: 'unsubscribed', unsubscribeReason: null })
  })

  test('every page shows the logo, the accent and the footer as the workspace set them', async () => {
    const { call, page, linkOf, person, setPage } = world()
    const deals = (await call('POST', API_PATHS.DASHBOARD_TOPICS, { name: 'Deals', visibility: 'private' })).body
    const tour = async (email: string): Promise<Record<string, string>> => {
      const reader = await person(email)
      const plain = await linkOf(reader.id)
      const topical = await linkOf(reader.id, deals.id)
      return {
        ask: (await page('GET', plain)).html,
        topics: (await page('GET', topical)).html,
        saved: (await page('POST', topical, `action=save&topic=${deals.id}`)).html,
        left: (await page('POST', topical, ONE_CLICK)).html,
        done: (await page('POST', plain)).html,
        thanks: (await page('POST', plain, 'action=reason&reason=other')).html,
        back: (await page('POST', plain, 'action=subscribe')).html,
      }
    }
    const titles: Record<string, string> = {
      ask: 'Unsubscribe from this list?',
      topics: 'Choose what you get',
      saved: 'Saved',
      left: 'Done',
      done: 'You are unsubscribed',
      thanks: 'Thanks for telling us',
      back: 'You are subscribed again',
    }
    const shown = await tour('ada@example.com')
    for (const [name, html] of Object.entries(shown)) {
      expect(`${name}: ${html.includes(`<h1>${titles[name]}</h1>`)}`).toBe(`${name}: true`)
      expect(`${name}: ${html.includes('<header><span>Acme Mail</span></header>')}`).toBe(`${name}: true`)
      expect(`${name}: ${html.includes('button{background:#0a0a0b}')}`).toBe(`${name}: true`)
      expect(`${name}: ${html.includes('<footer>Sent by Acme Mail</footer>')}`).toBe(`${name}: true`)
    }

    await setPage({ showLogo: false, accent: '#9e77ed' })
    const hidden = await tour('grace@example.com')
    for (const [name, html] of Object.entries(hidden)) {
      expect(`${name}: ${html.includes(`<h1>${titles[name]}</h1>`)}`).toBe(`${name}: true`)
      expect(`${name}: ${html.includes('<header>')}`).toBe(`${name}: false`)
      expect(`${name}: ${html.includes('button{background:#9e77ed}')}`).toBe(`${name}: true`)
      expect(`${name}: ${html.includes('<footer>Sent by Acme Mail</footer>')}`).toBe(`${name}: true`)
    }
  })

  test('shows the picture of the workspace only from its own https file host', async () => {
    const { call, page, linkOf, person, store, setPage } = world()
    const ada = await person('ada@example.com')
    const link = await linkOf(ada.id)
    const pictured = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: PICTURE })
    expect(pictured.status).toBe(200)
    const address: string = pictured.body.image
    expect(address.startsWith(FILES)).toBe(true)
    const logo = `<header><img src="${address}" alt="" width="40" height="40"><span>Acme Mail</span></header>`
    expect((await page('GET', link)).html).toContain(logo)
    expect((await page('POST', link)).html).toContain(logo)

    await setPage({ showLogo: false })
    const hidden = await page('GET', link)
    expect(hidden.html).not.toContain('<img')
    expect(hidden.html).not.toContain('<header>')
    await setPage({ showLogo: true })

    await store.adjust('workspaces', WORKSPACE, WORKSPACE, {
      at: Date.now(),
      set: { image: 'img_x" onerror="alert(1).webp' },
    })
    const odd = await page('GET', link)
    expect(odd.html).not.toContain('<img')
    expect(odd.html).not.toContain('onerror')
    expect(odd.html).toContain('<header><span>Acme Mail</span></header>')
  })

  test('shows no picture where the files are not served over https', async () => {
    const { call, page, linkOf, person } = world('http://localhost:2222')
    const ada = await person('ada@example.com')
    const pictured = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: PICTURE })
    expect(pictured.body.image.startsWith('http://localhost:2222')).toBe(true)
    const asked = await page('GET', await linkOf(ada.id))
    expect(asked.html).not.toContain('<img')
    expect(asked.html).toContain('<header><span>Acme Mail</span></header>')
  })

  test('escapes the name of the workspace and every word it wrote', async () => {
    const { call, page, linkOf, person, setPage } = world()
    const ada = await person('ada@example.com')
    const renamed = await call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Tom & Jerry\'s <b>Mail</b>' })
    expect(renamed.status).toBe(200)
    await setPage({
      title: '<script>alert(1)</script>',
      message: 'Bye & "farewell" <i>now</i>',
      button: '<b>Back</b>',
    })
    const link = await linkOf(ada.id)
    const name = 'Tom &amp; Jerry&#39;s &lt;b&gt;Mail&lt;/b&gt;'
    const asked = await page('GET', link)
    expect(asked.html).toContain(`<header><span>${name}</span></header>`)
    expect(asked.html).toContain(`<footer>Sent by ${name}</footer>`)
    const done = await page('POST', link)
    expect(done.html).toContain('<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>')
    expect(done.html).toContain('<h1>&lt;script&gt;alert(1)&lt;/script&gt;</h1>')
    expect(done.html).toContain('<p>Bye &amp; &quot;farewell&quot; &lt;i&gt;now&lt;/i&gt;</p>')
    expect(done.html).toContain('value="subscribe">&lt;b&gt;Back&lt;/b&gt;</button>')
    expect(done.html).toContain(`<footer>Sent by ${name}</footer>`)
    for (const raw of ['<script>', '<b>', '<i>', 'Jerry\'s']) expect(done.html).not.toContain(raw)
  })
})

describe('the migration that gives a contact its unsubscribe reason', () => {
  test('writes no reason on the contacts that were there, and leaves one that has a reason alone', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const row = (id: string, more: Record<string, unknown> = {}) =>
      JSON.stringify({ id, workspaceId: 'ws_a', createdAt: 1, updatedAt: 1, ...more })
    insert.run('contacts', 'ws_a', 'con_old', 1, 1, '', row('con_old', { email: 'old@example.com', status: 'unsubscribed' }))
    insert.run('contacts', 'ws_a', 'con_new', 1, 1, '', row('con_new', { email: 'new@example.com', status: 'unsubscribed', unsubscribeReason: 'other' }))
    insert.run('emails', 'ws_a', 'em_old', 1, 1, '', row('em_old', { subject: 'Old' }))
    expect((await store.get('contacts', 'ws_a', 'con_old')) as unknown as Record<string, unknown>).not.toHaveProperty('unsubscribeReason')

    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0039_unsubscribe_reasons.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    const old = (await store.get('contacts', 'ws_a', 'con_old')) as unknown as Record<string, unknown>
    expect(old).toHaveProperty('unsubscribeReason')
    expect(old.unsubscribeReason).toBeNull()
    expect(old.email).toBe('old@example.com')
    expect((await store.get('contacts', 'ws_a', 'con_new'))?.unsubscribeReason).toBe('other')
    expect((await store.get('emails', 'ws_a', 'em_old')) as unknown as Record<string, unknown>).not.toHaveProperty('unsubscribeReason')
  })
})
