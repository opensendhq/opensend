import { beforeEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { bodyWithLink, unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type { DashboardEnv, DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const ORIGIN = 'http://localhost'
const OWNER = 'nm_live_owner'
const WORKSPACE = 'ws_demo'
const FROM = 'Acme <news@mail.example.com>'
const ENV: DashboardEnv = {
  DASHBOARD_DEMO: 'on',
  COOKIE_DOMAIN: 'localhost',
  NEXTMAIL_API_KEY: OWNER,
  NEXTMAIL_API_URL: 'https://platform.test',
  API_URL: 'https://api.opensend.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

let makeStore = STORES.memory!

const world = () => {
  const store = makeStore()
  const api = fakePlatform(OWNER, Date.now)
  const base: DashboardPorts = { ...dashboardPorts() }
  const platform = dashboardPlatform(ENV, store, base, { fetcher: api.fetcher, maxRetries: 0 })
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(platform, ENV),
    apiUrl: 'https://api.opensend.test',
    sign: (value) => signedWith(ENV.AUTH_SECRET ?? '', value),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => platform,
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
  const page = async (method: string, link: string, form?: string) => {
    const answer = await app.fetch(
      new Request(`${ORIGIN}${new URL(link).pathname}`, {
        method,
        headers: form === undefined ? {} : { 'content-type': 'application/x-www-form-urlencoded' },
        body: form,
      }),
      ENV,
    )
    return { status: answer.status, text: await answer.text() }
  }
  const audience = async (name: string) => (await call('POST', API_PATHS.DASHBOARD_AUDIENCES, { name })).body
  const person = async (email: string, extra: Record<string, unknown> = {}) =>
    call('POST', API_PATHS.DASHBOARD_CONTACTS, { email, ...extra })
  const one = (id: string) => fillPath(API_PATHS.DASHBOARD_CONTACT, { id })
  const sentTo = async (input: Record<string, unknown>) => {
    api.state.emails.length = 0
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'News', subject: 'News', from: FROM, ...input })
    if (draft.status !== 200) return { draft, sent: draft, mail: [] as { to: string; text: string }[] }
    const sent = await call('POST', fillPath(API_PATHS.DASHBOARD_BROADCAST_SEND, { id: draft.body.id }))
    const mail = api.state.emails.map((entry) => ({
      to: (entry.body.to as string[])[0]!,
      text: String(entry.body.text ?? ''),
    }))
    return { draft, sent, mail }
  }
  const linkIn = (text: string): string => text.split('Unsubscribe: ')[1]!.trim()
  return { store, api, ports, call, page, audience, person, one, sentTo, linkIn }
}

describe('the unsubscribe footer', () => {
  const footer = (link: string): string => `<p><a href="${link}">Unsubscribe</a></p>`
  const link = 'https://api.example.com/u'

  test('goes inside a whole document, before its body ends, and after a fragment', () => {
    expect(bodyWithLink('<html><body><p>Hi</p></body></html>', link, footer)).toBe(
      `<html><body><p>Hi</p>${footer(link)}</body></html>`,
    )
    expect(bodyWithLink('<HTML><BODY>Hi</BODY></HTML>', link, footer)).toBe(`<HTML><BODY>Hi${footer(link)}</BODY></HTML>`)
    expect(bodyWithLink('<p>Hi</p>', link, footer)).toBe(`<p>Hi</p>${footer(link)}`)
    const own = '<body><a href="{{unsubscribe_url}}">Leave</a></body>'
    expect(bodyWithLink(own, link, footer)).toBe(own)
    expect(bodyWithLink('<body>Hi</body>', '', footer)).toBe('<body>Hi</body>')
    expect(bodyWithLink(null, link, footer)).toBeNull()
  })
})

describe.each(Object.keys(STORES))('properties and topics on the %s store', (kind) => {
  beforeEach(() => {
    makeStore = STORES[kind]!
  })

  test('gives a property a type and a fallback, and holds contacts to it', async () => {
    const { call, person, one } = world()
    const properties = API_PATHS.DASHBOARD_CONTACT_PROPERTIES
    const property = (id: string) => fillPath(API_PATHS.DASHBOARD_CONTACT_PROPERTY, { id })
    const plan = await call('POST', properties, { key: 'plan', fallback: 'free' })
    expect(plan.status).toBe(200)
    expect(plan.body).toMatchObject({ object: 'contact_property', id: 'prop_plan', key: 'plan', type: 'string', fallback: 'free' })
    const seats = await call('POST', properties, { key: 'seats', type: 'number' })
    expect(seats.body).toMatchObject({ id: 'prop_seats', type: 'number', fallback: null })
    const twice = await call('POST', properties, { key: 'plan' })
    expect({ status: twice.status, code: twice.body.error.code }).toEqual({ status: 409, code: 'property_taken' })
    const wrong = await call('POST', properties, { key: 'vip', type: 'boolean', fallback: 'yes' })
    expect(wrong.status).toBe(422)
    expect(wrong.body.error.message).toContain('fallback')
    expect((await call('POST', properties, { key: 'not a key' })).status).toBe(422)
    const listed = await call('GET', properties)
    expect(listed.body.data.map((each: any) => each.key).sort()).toEqual(['plan', 'seats'])
    expect((await call('GET', property('prop_seats'))).body.key).toBe('seats')
    expect((await call('GET', property('prop_nope'))).status).toBe(404)
    expect((await call('PATCH', property('prop_seats'), { fallback: 1 })).body.fallback).toBe(1)
    expect((await call('PATCH', property('prop_seats'), { fallback: 'one' })).status).toBe(422)

    const refused = await person('ada@example.com', { properties: { seats: 'three' } })
    expect(refused.status).toBe(422)
    expect(refused.body.error.message).toBe('properties.seats takes a number.')
    const ada = await person('ada@example.com', { properties: { plan: 'pro', seats: 3, nickname: 'ace' } })
    expect(ada.body.properties).toEqual({ plan: 'pro', seats: 3, nickname: 'ace' })
    const mistyped = await call('PATCH', one(ada.body.id), { properties: { seats: 'many' } })
    expect(mistyped.status).toBe(422)
    expect((await call('PATCH', one(ada.body.id), { properties: { seats: null } })).body.properties).toEqual({ plan: 'pro', nickname: 'ace' })

    expect((await call('DELETE', property('prop_plan'))).body).toMatchObject({ object: 'contact_property', id: 'prop_plan', deleted: true })
    expect((await call('GET', one(ada.body.id))).body.properties.plan).toBe('pro')
    expect((await call('PATCH', one(ada.body.id), { properties: { plan: 5 } })).body.properties.plan).toBe(5)
  })

  test('fills a broadcast with what a contact holds, or with the fallback of the property', async () => {
    const { call, audience, person, sentTo } = world()
    await call('POST', API_PATHS.DASHBOARD_CONTACT_PROPERTIES, { key: 'plan', fallback: 'free' })
    const readers = await audience('Readers')
    await person('ada@example.com', { firstName: 'Ada', properties: { plan: 'pro' }, audienceIds: [readers.id] })
    await person('grace@example.com', { firstName: 'Grace', audienceIds: [readers.id] })
    const { sent, mail } = await sentTo({ audienceId: readers.id, text: 'Hello {{first_name}}, you are on {{plan}}.' })
    expect(sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    expect(mail.map((each) => each.text.split('\n')[0]).sort()).toEqual([
      'Hello Ada, you are on pro.',
      'Hello Grace, you are on free.',
    ])
  })

  test('sends a broadcast on a topic only to those who get it, and lets a reader leave one topic', async () => {
    const { call, page, audience, person, one, sentTo, linkIn } = world()
    const topics = API_PATHS.DASHBOARD_TOPICS
    const topic = (id: string) => fillPath(API_PATHS.DASHBOARD_TOPIC, { id })
    const news = (await call('POST', topics, { name: 'Product news', description: 'What we shipped.' })).body
    expect(news).toMatchObject({ object: 'topic', defaultSubscription: 'opt_in', visibility: 'public' })
    const deals = (await call('POST', topics, { name: 'Deals', defaultSubscription: 'opt_out', visibility: 'private' })).body
    expect((await call('GET', topics)).body.total).toBe(2)
    expect((await call('PATCH', topic(deals.id), { description: 'Now and then.' })).body.description).toBe('Now and then.')

    const readers = await audience('Readers')
    const ada = (await person('ada@example.com', { audienceIds: [readers.id] })).body
    const grace = (await person('grace@example.com', { audienceIds: [readers.id], topics: { [news.id]: 'opt_out' } })).body
    const linus = (await person('linus@example.com', { audienceIds: [readers.id], topics: { [deals.id]: 'opt_in' } })).body
    expect(grace.topics).toEqual({ [news.id]: 'opt_out' })
    expect((await person('x@example.com', { topics: { top_nope: 'opt_in' } })).body.error.code).toBe('topic_missing')
    expect((await call('PATCH', one(ada.id), { topics: { top_nope: 'opt_out' } })).body.error.code).toBe('topic_missing')

    const first = await sentTo({ audienceId: readers.id, topicId: news.id, text: 'News.' })
    expect(first.draft.body.topicId).toBe(news.id)
    expect(first.sent.body).toMatchObject({ status: 'sent', recipients: 2, failed: 0 })
    expect(first.mail.map((each) => each.to).sort()).toEqual(['ada@example.com', 'linus@example.com'])

    const adaLink = linkIn(first.mail.find((each) => each.to === 'ada@example.com')!.text)
    expect(new URL(adaLink).pathname.split('/').pop()!.split('.')).toHaveLength(4)
    const shown = await page('GET', adaLink)
    expect(shown.status).toBe(200)
    expect(shown.text).toContain('Product news')
    expect(shown.text).toContain('What we shipped.')
    expect(shown.text).not.toContain('Deals')
    expect(shown.text).toContain(`value="${news.id}" checked`)
    const linusLink = linkIn(first.mail.find((each) => each.to === 'linus@example.com')!.text)
    expect((await page('GET', linusLink)).text).toContain('Deals')

    const left = await page('POST', adaLink, 'List-Unsubscribe=One-Click')
    expect(left.status).toBe(200)
    expect(left.text).toContain('You will not get Product news from us any more.')
    expect((await call('GET', one(ada.id))).body).toMatchObject({ status: 'subscribed', topics: { [news.id]: 'opt_out' } })
    expect((await page('GET', adaLink)).text).toContain(`value="${news.id}">`)

    const second = await sentTo({ audienceId: readers.id, topicId: news.id, text: 'More news.' })
    expect(second.mail.map((each) => each.to)).toEqual(['linus@example.com'])
    const offers = await sentTo({ audienceId: readers.id, topicId: deals.id, text: 'A deal.' })
    expect(offers.mail.map((each) => each.to)).toEqual(['linus@example.com'])
    const everyone = await sentTo({ audienceId: readers.id, text: 'To all.' })
    expect(everyone.mail.map((each) => each.to).sort()).toEqual(['ada@example.com', 'grace@example.com', 'linus@example.com'])
    expect(new URL(linkIn(everyone.mail[0]!.text)).pathname.split('/').pop()!.split('.')).toHaveLength(3)

    const saved = await page('POST', linusLink, `action=save&topic=${news.id}`)
    expect(saved.text).toContain('Saved')
    expect((await call('GET', one(linus.id))).body.topics).toEqual({ [news.id]: 'opt_in', [deals.id]: 'opt_out' })
    const all = await page('POST', linusLink, 'action=all')
    expect(all.status).toBe(200)
    expect((await call('GET', one(linus.id))).body.status).toBe('unsubscribed')
    expect((await page('GET', `${adaLink}x`)).status).toBe(404)

    const unknown = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'X', subject: 'X', from: FROM, audienceId: readers.id, topicId: 'top_nope', text: 'X' })
    expect(unknown.body.error.code).toBe('topic_missing')
    const draft = await call('POST', API_PATHS.DASHBOARD_BROADCASTS, { name: 'Later', subject: 'Later', from: FROM, audienceId: readers.id, topicId: news.id, text: 'Later' })
    const held = await call('DELETE', topic(news.id))
    expect({ status: held.status, code: held.body.error.code }).toEqual({ status: 409, code: 'topic_in_use' })
    const cleared = await call('PATCH', fillPath(API_PATHS.DASHBOARD_BROADCAST, { id: draft.body.id }), { topicId: null })
    expect(cleared.body.topicId).toBeNull()
    expect((await call('DELETE', topic(news.id))).body).toMatchObject({ object: 'topic', id: news.id, deleted: true })
    expect((await call('GET', topic(news.id))).status).toBe(404)
  })

  test('a link from before the move still finds its person', async () => {
    const { store, ports, page, person, call, one } = world()
    const ada = (await person('ada@example.com')).body
    const now = Date.now()
    await store.put('contact_aliases', { id: 'con_before', workspaceId: WORKSPACE, createdAt: now, updatedAt: now, contactId: ada.id })
    const token = await unsubscribeTokenOf(ports, WORKSPACE, 'con_before')
    const link = `https://api.opensend.test${fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token })}`
    expect((await page('GET', link)).status).toBe(200)
    expect((await page('POST', link, 'List-Unsubscribe=One-Click')).status).toBe(200)
    expect((await call('GET', one(ada.id))).body.status).toBe('unsubscribed')
    const stray = await unsubscribeTokenOf(ports, WORKSPACE, 'con_nobody')
    expect((await page('GET', `https://api.opensend.test${fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token: stray })}`)).status).toBe(404)
  })
})
