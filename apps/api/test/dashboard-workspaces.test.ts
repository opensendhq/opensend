import { describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_PICTURE_EDGE_MAX,
  DASHBOARD_PICTURE_MAX_BYTES,
} from '#api/constants/dashboard-images'
import { DASHBOARD_HOLD_LOCK } from '#api/constants/dashboard-refusals'
import { FAKE_IMAGE_PNG } from '#api/constants/fake-images'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { joinedInvitations } from '#api/testing/invitations'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardCheckoutRequest,
  DashboardCustomerRequest,
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlanId } from '#api/types/types/dashboard-sets'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DASHBOARD_STORAGE_FIELD } from '#api/constants/dashboard-storage'
import { storageRoomOf } from '#api/lib/dashboard/storage'
import { billingStub } from '#api-test/billing-stub'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const BASE: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, API_URL: API }
const FILES = `${API}${fillPath(API_PATHS.DASHBOARD_FILE, { key: '' })}`

const webpOf = (width: number, height: number, filler = 0): Uint8Array => {
  const bits = (width - 1) | ((height - 1) << 14)
  const chunk = [0x2f, bits & 0xff, (bits >> 8) & 0xff, (bits >> 16) & 0xff, (bits >> 24) & 0xff]
  const body = [...chunk, ...Array.from({ length: filler }, () => 7)]
  const padded = body.length % 2 === 0 ? body : [...body, 0]
  const size = 4 + 8 + padded.length
  const le = (value: number) => [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff]
  const text = (value: string) => [...value].map((letter) => letter.charCodeAt(0))
  return Uint8Array.from([
    ...text('RIFF'),
    ...le(size),
    ...text('WEBP'),
    ...text('VP8L'),
    ...le(body.length),
    ...padded,
  ])
}

const base64Of = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes))

const closeOf = (name: string): string =>
  `${API_PATHS.DASHBOARD_WORKSPACE}?confirm=${encodeURIComponent(name)}`

const SMALL = base64Of(webpOf(64, 64))
const OTHER = base64Of(webpOf(96, 96))

const worldOf = (kind: string, extra: DashboardEnv = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...extra, ...(db ? { DB: db } : {}) }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const files = memoryFiles()
  const checkouts: DashboardCheckoutRequest[] = []
  const customers: DashboardCustomerRequest[] = []
  const billing = billingStub({
    customer: async (request) => {
      customers.push(request)
      return request.known ?? `cus_${request.workspaceId}`
    },
    checkout: async (request) => {
      checkouts.push(request)
      return `https://pay.example.com/${request.workspaceId}`
    },
  })
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    files,
    billing,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)
  if (!auth) throw new Error('sign-in is off in this world')
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  let browsers = 0

  const browser = () => {
    browsers += 1
    const from = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (
      method: string,
      path: string,
      body?: unknown,
      headers: Record<string, string> = {},
    ) => {
      const answer = await app.fetch(
        new Request(path.startsWith('http') ? path : `${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': from,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size
              ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') }
              : {}),
            ...headers,
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        const name = pair.slice(0, at)
        const value = pair.slice(at + 1)
        if (!value || /max-age=0/i.test(cookie)) jar.delete(name)
        else jar.set(name, value)
      }
      const type = answer.headers.get('content-type') ?? ''
      if (!type.includes('json')) {
        return { status: answer.status, body: null as any, type, bytes: new Uint8Array(await answer.arrayBuffer()) }
      }
      return { status: answer.status, body: (await answer.json()) as any, type, bytes: new Uint8Array() }
    }
    const signIn = async (email: string) => {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      expect(asked.status).toBe(200)
      const mail = [...sent].reverse().find((entry) => entry.to === email)
      const otp = /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp })
      expect(done.status).toBe(200)
    }
    return { call, signIn }
  }
  const told = (workspaceId: string, planId: DashboardPlanId, active: boolean, ended: boolean) =>
    settleBillingChange(store, ports, {
      workspaceId,
      planId,
      interval: 'month',
      active,
      ended,
      renewsAt: active ? Date.now() + 30 * 86_400_000 : null,
    })
  const paid = (workspaceId: string, planId: DashboardPlanId | null) =>
    told(workspaceId, planId ?? 'pro', planId !== null, planId === null)
  const overdue = (workspaceId: string, planId: DashboardPlanId) => told(workspaceId, planId, false, false)
  return { browser, store, files, ports, env, checkouts, customers, paid, overdue }
}

for (const kind of ['memory', 'd1']) {
  describe(`workspaces of one person, on the ${kind} store`, () => {
    test('a first workspace waits for its name, and an update that names it ends the wait', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const first = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
      expect(first.status).toBe(200)
      expect(first.body).toMatchObject({ name: "ada's workspace", named: false, image: null })
      const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(account.body.workspaces).toEqual([
        { id: first.body.id, name: "ada's workspace", image: null, plan: 'free', role: 'owner', current: true },
      ])

      const untouched = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { replyTo: '' })
      expect(untouched.body.named).toBe(false)

      const named = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, {
        name: 'Analytical Engines',
        image: SMALL,
      })
      expect(named.status).toBe(200)
      expect(named.body).toMatchObject({ name: 'Analytical Engines', named: true })
      expect(named.body.image.startsWith(FILES)).toBe(true)
      expect(named.body.image.endsWith('.webp')).toBe(true)

      const served = await ada.call('GET', named.body.image)
      expect(served.status).toBe(200)
      expect(served.type).toBe('image/webp')
      expect(base64Of(served.bytes)).toBe(SMALL)
      const again = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(again.body.workspaces[0]).toMatchObject({ name: 'Analytical Engines', image: named.body.image })
    })

    test('a new picture replaces the old file, the same picture keeps it, and null removes it', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const one = (await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })).body.image
      const same = (await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })).body.image
      expect(same).toBe(one)
      expect((await ada.call('GET', one)).status).toBe(200)

      const two = (await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: OTHER })).body.image
      expect(two).not.toBe(one)
      expect((await ada.call('GET', one)).status).toBe(404)
      expect((await ada.call('GET', two)).status).toBe(200)

      const kept = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Engines' })
      expect(kept.body.image).toBe(two)

      const none = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: null })
      expect(none.body.image).toBeNull()
      expect((await ada.call('GET', two)).status).toBe(404)
    })

    test('counts the picture of a workspace toward its storage once, and frees it when replaced or removed', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const id = (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces[0].id as string
      const used = async () => ((await world.store.get('workspaces', id, id)) as any)?.usage?.storage ?? 0
      const small = webpOf(64, 64).byteLength
      const other = webpOf(96, 96).byteLength
      expect(await used()).toBe(0)
      await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })
      expect(await used()).toBe(small)
      await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })
      expect(await used()).toBe(small)
      await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: OTHER })
      expect(await used()).toBe(other)
      await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: null })
      expect(await used()).toBe(0)

      await world.store.adjust('workspaces', id, id, {
        at: Date.now(),
        add: { [DASHBOARD_STORAGE_FIELD]: (await storageRoomOf(world.store, Date.now(), id)) - small + 1 },
      })
      const full = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })
      expect(full.body.error.code).toBe('storage_full')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces[0].image).toBeNull()
    })

    test('a picture has to be a small square WebP file, and the refusal names the field', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const tooWide = DASHBOARD_PICTURE_EDGE_MAX + 1
      const heavy = webpOf(64, 64, DASHBOARD_PICTURE_MAX_BYTES)
      const refusals: [string, string][] = [
        ['a PNG', FAKE_IMAGE_PNG],
        ['not square', base64Of(webpOf(64, 32))],
        ['too many pixels', base64Of(webpOf(tooWide, tooWide))],
        ['too many bytes', base64Of(heavy)],
        ['not base64', 'not base64 at all!'],
        ['empty', ''],
      ]
      for (const [what, image] of refusals) {
        const answer = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image })
        expect([what, answer.status]).toEqual([what, 422])
        expect(answer.body.error.message).toContain('image')
      }
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.image).toBeNull()

      const largest = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, {
        image: base64Of(webpOf(DASHBOARD_PICTURE_EDGE_MAX, DASHBOARD_PICTURE_EDGE_MAX)),
      })
      expect(largest.status).toBe(200)
    })

    test('a picture is refused, not lost, where no file storage is connected', async () => {
      const world = worldOf(kind)
      world.ports.files = null
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const answer = await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })
      expect(answer.status).toBe(409)
      expect(answer.body.error.code).toBe('images_off')
    })

    test('with their free workspace on a paid plan, a person makes another, owns it, and opens it', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      expect(await world.paid(home.id, 'pro')).toBe(true)
      const made = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: '  Difference  ', image: SMALL })
      expect(made.status).toBe(200)
      expect(made.body).toMatchObject({
        workspace: { id: made.body.id, name: 'Difference', role: 'owner', current: false, plan: 'free' },
        checkout: null,
      })
      expect(made.body.id).not.toBe(home.id)
      expect((await ada.call('GET', made.body.workspace.image)).status).toBe(200)
      expect(world.checkouts).toEqual([])

      const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(account.body.workspaces.map((entry: any) => [entry.name, entry.plan, entry.current]).sort()).toEqual([
        ['Difference', 'free', false],
        ["ada's workspace", 'pro', true],
      ])

      const inside = { 'x-workspace': made.body.id }
      const opened = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)
      expect(opened.body).toMatchObject({
        id: made.body.id,
        name: 'Difference',
        slug: 'difference',
        named: true,
        image: made.body.workspace.image,
        billingEmail: 'ada@example.com',
        plan: { id: 'free' },
        viewer: { role: 'owner', email: 'ada@example.com' },
      })
      const members = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS, undefined, inside)
      expect(members.body.data.map((member: any) => [member.email, member.role])).toEqual([
        ['ada@example.com', 'owner'],
      ])
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home.id)
    })

    test('a burst of requests opens one free workspace at most, and leaves nothing of the others', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      expect(await world.paid(home.id, 'pro')).toBe(true)
      const ask = (name: string, image?: string) =>
        ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name, ...(image ? { image } : {}) })
      const answers = await Promise.all(
        Array.from({ length: 12 }, (_, at) => ask(`Burst ${at}`, at % 2 ? SMALL : undefined)),
      )
      const made = answers.filter((answer) => answer.status === 200)
      const refused = answers.filter((answer) => answer.status !== 200)
      expect(made.length).toBeLessThanOrEqual(1)
      expect(refused.every((answer) => answer.body.error.code === 'workspace_limit')).toBe(true)
      const held = async () =>
        (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces.map((entry: any) => entry.plan)
      if (made.length === 0) expect((await ask('Again')).status).toBe(200)
      expect((await held()).sort()).toEqual(['free', 'pro'])
      expect((await ask('Once more')).body.error.code).toBe('workspace_limit')
      expect(await world.files.removeUnder('')).toBe(made[0]?.body.workspace.image ? 1 : 0)
    })

    test('two requests that cross open one free workspace, and the later one is told why', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      expect(await world.paid(home.id, 'pro')).toBe(true)
      const ask = (name: string) => ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name })
      const crossed: { status: number }[] = []
      const { put } = world.store
      const putCrossed: typeof put = async (collection, row) => {
        if (collection === 'workspaces' && crossed.length === 0) {
          crossed.push({ status: 0 })
          crossed[0] = await ask('Second')
        }
        return put(collection, row)
      }
      world.store.put = putCrossed
      const first = await ask('First')
      expect([crossed[0]?.status, first.status, first.body.error?.code]).toEqual([200, 403, 'workspace_limit'])
      const { workspaces } = (await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body
      expect(workspaces.map((entry: any) => entry.name).sort()).toEqual(['Second', "ada's workspace"])
    })

    test('one person has one free workspace, and another one is paid for before it exists', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body

      const bare = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second' })
      expect(bare.status).toBe(403)
      expect(bare.body.error.code).toBe('workspace_limit')
      const unsold = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'free' })
      expect(unsold.body.error.code).toBe('plan_unsold')
      const badPicture = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro', image: FAKE_IMAGE_PNG })
      expect(badPicture.status).toBe(422)
      expect(world.checkouts).toEqual([])

      const ordered = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro', interval: 'year' })
      expect(ordered.status).toBe(200)
      const id: string = ordered.body.id
      expect(id).not.toBe(home.id)
      expect(ordered.body).toEqual({ id, workspace: null, checkout: `https://pay.example.com/${id}` })
      expect(world.customers).toEqual([{ workspaceId: id, email: 'ada@example.com', name: 'Second' }])
      expect(world.checkouts).toEqual([
        {
          workspaceId: id,
          customerId: `cus_${id}`,
          planId: 'pro',
          interval: 'year',
          returnUrl: `${APP}/?workspace=${id}&paid=1`,
          backUrl: `${APP}/`,
          look: checkoutLookOf({ appUrl: APP }),
          order: { userId: expect.any(String), memberId: expect.stringMatching(/^mem_/), name: 'Second' },
        },
      ])

      const inside = { 'x-workspace': id }
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(1)
      expect(await world.store.get('workspaces', id, id)).toBeNull()
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).body.id).toBe(home.id)
      expect(await world.overdue(id, 'pro')).toBe(false)
      expect(await world.paid(id, null)).toBe(false)
      expect(await world.store.get('workspaces', id, id)).toBeNull()

      const again = await ada.call('POST', `${API_PATHS.DASHBOARD_WORKSPACE}?theme=dark`, { name: '  Second, renamed ', planId: 'max', image: SMALL })
      expect(again.body).toEqual({ id, workspace: null, checkout: `https://pay.example.com/${id}` })
      expect(world.checkouts).toHaveLength(2)
      expect(world.checkouts[1]!.look).toEqual({ ground: '#000000', button: '#0a0a0b', logo: `${APP}/brand/logo-dark.png` })
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(1)

      expect(await world.paid(id, 'max')).toBe(true)
      expect(await world.store.get('workspace_orders', id, id)).toBeNull()
      const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(account.body.workspaces.map((entry: any) => [entry.name, entry.plan, entry.role, entry.current]).sort()).toEqual([
        ['Second, renamed', 'max', 'owner', false],
        ["ada's workspace", 'free', 'owner', true],
      ])
      const running = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)
      expect(running.body).toMatchObject({
        id,
        name: 'Second, renamed',
        slug: 'second-renamed',
        named: true,
        billingEmail: 'ada@example.com',
        plan: { id: 'max', interval: 'month' },
        viewer: { role: 'owner', email: 'ada@example.com' },
      })
      expect(running.body.image.startsWith(FILES)).toBe(true)
      const picture = await ada.call('GET', running.body.image)
      expect([picture.status, picture.type, base64Of(picture.bytes)]).toEqual([200, 'image/webp', SMALL])
      const members = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS, undefined, inside)
      expect(members.body.data.map((member: any) => [member.email, member.role, member.status])).toEqual([
        ['ada@example.com', 'owner', 'active'],
      ])
      expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, inside)).status).toBe(200)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home.id)

      expect(await world.paid(id, 'max')).toBe(true)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(2)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS, undefined, inside)).body.data).toHaveLength(1)

      const third = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Third', planId: 'pro' })
      expect(third.status).toBe(200)
      expect(third.body.workspace).toBeNull()
      expect(third.body.id).not.toBe(id)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(2)
    })

    test('a paid workspace whose plan ends is locked until a plan is paid again, or closed', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const ordered = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro', image: SMALL })
      const id: string = ordered.body.id
      const inside = { 'x-workspace': id }
      await world.paid(id, 'pro')
      const image: string = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).body.image

      expect(await world.paid(id, null)).toBe(true)
      const lapsed = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)
      expect(lapsed.status).toBe(200)
      expect(lapsed.body.plan).toMatchObject({ id: 'none', name: 'No plan', stopsAtLimit: true })
      expect(lapsed.body.limits.every((limit: any) => limit.limit === 0)).toBe(true)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces.find((entry: any) => entry.id === id).plan).toBe('none')
      for (const path of [API_PATHS.DASHBOARD_DOMAINS, API_PATHS.DASHBOARD_API_KEYS, API_PATHS.DASHBOARD_EMAILS]) {
        const closed = await ada.call('GET', path, undefined, inside)
        expect([path, closed.status, closed.body.error.code]).toEqual([path, 403, 'limit_reached'])
        expect(closed.body.error.message).toContain('has no plan')
      }
      expect((await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI', access: 'full' }, inside)).body.error.message).toContain('has no plan')
      expect((await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second, renamed' }, inside)).status).toBe(200)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_BILLING_PLANS, undefined, inside)).status).toBe(200)
      const checkout = await ada.call('POST', API_PATHS.DASHBOARD_BILLING_CHECKOUT, { planId: 'max' }, inside)
      expect(checkout.body.url).toBe(`https://pay.example.com/${id}`)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS)).status).toBe(200)

      expect(await world.paid(id, 'max')).toBe(true)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, inside)).status).toBe(200)
      await world.paid(id, null)

      const closed = await ada.call('DELETE', closeOf('Second, renamed'), undefined, inside)
      expect(closed.status).toBe(200)
      expect((await ada.call('GET', image)).status).toBe(404)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(1)
    })

    test('a workspace whose payment is overdue is not closed, since its subscription would go on without it', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const { id } = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })).body
      const inside = { 'x-workspace': id }
      await world.paid(id, 'pro')
      await world.overdue(id, 'pro')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).body.plan).toMatchObject({ id: 'none', onHold: { id: 'pro' } })
      const locked = await ada.call('GET', API_PATHS.DASHBOARD_DOMAINS, undefined, inside)
      expect([locked.status, locked.body.error.code, locked.body.error.message]).toEqual([403, 'limit_reached', DASHBOARD_HOLD_LOCK.message])
      const kept = await ada.call('DELETE', closeOf('Second'), undefined, inside)
      expect([kept.status, kept.body.error.code]).toEqual([409, 'workspace_paid'])
      await world.paid(id, null)
      expect((await ada.call('DELETE', closeOf('Second'), undefined, inside)).status).toBe(200)
    })

    test('an order whose workspace was already made is not used again', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const first = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })).body
      const order = (await world.store.get('workspace_orders', first.id, first.id))!
      await world.paid(first.id, 'pro')
      await world.store.put('workspace_orders', order)
      expect(await world.paid(first.id, 'pro')).toBe(true)
      expect(await world.store.get('workspace_orders', first.id, first.id)).toBeNull()
      await world.store.put('workspace_orders', order)
      const next = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Third', planId: 'pro' })).body
      expect(next.id).not.toBe(first.id)
      expect(await world.store.get('workspace_orders', first.id, first.id)).toBeNull()
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(2)
    })

    test('a picture cannot be ordered where no pictures are kept', async () => {
      const world = worldOf(kind)
      world.ports.files = null
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const answer = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro', image: SMALL })
      expect(answer.status).toBeGreaterThanOrEqual(400)
      expect(world.checkouts).toEqual([])
      const plain = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })
      expect(plain.body.workspace).toBeNull()
      expect(await world.paid(plain.body.id, 'pro')).toBe(true)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { 'x-workspace': plain.body.id })).body.image).toBeNull()
    })

    test('another workspace cannot be bought where nothing is sold', async () => {
      const world = worldOf(kind)
      world.ports.billing = null
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const answer = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })
      expect(answer.body.error.code).toBe('billing_off')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(1)
    })

    test('a plan that ends leaves the free plan to a person who has no other free workspace', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      await world.paid(home.id, 'max')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('max')
      await world.paid(home.id, null)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
    })

    test('an API key of a workspace that lost its plan sends nothing', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const made = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })).body
      const inside = { 'x-workspace': made.id }
      await world.paid(made.id, 'pro')
      const key = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI', access: 'full' }, inside)
      expect(key.status).toBe(200)
      await world.paid(made.id, null)
      const program = world.browser()
      const sent = await program.call(
        'POST',
        API_PATHS.DASHBOARD_EMAILS,
        { from: 'hello@mail.example.com', to: 'grace@example.com', subject: 'Hi', text: 'Hello' },
        { authorization: `Bearer ${key.body.token}` },
      )
      expect(sent.status).toBeGreaterThanOrEqual(400)
      const seen = await program.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, { authorization: `Bearer ${key.body.token}` })
      expect(seen.body.plan.id).toBe('none')
    })

    test('a server of one’s own sets no number of workspaces and asks for no plan', async () => {
      const world = worldOf(kind)
      world.ports.firstPlan = { id: 'self_hosted', name: 'Self-hosted', limits: {} }
      world.ports.billing = null
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      for (let count = 0; count < 4; count += 1) {
        const answer = await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: `Team ${count}` })
        expect(answer.status).toBe(200)
        expect(answer.body).toMatchObject({ workspace: { plan: 'self_hosted' }, checkout: null })
      }
    })

    test('closing a workspace removes its picture', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      await world.paid(home.id, 'pro')
      const made = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Short lived', image: SMALL })).body
      const image: string = made.workspace.image
      expect((await ada.call('GET', image)).status).toBe(200)
      const closed = await ada.call('DELETE', closeOf('Short lived'), undefined, { 'x-workspace': made.id })
      expect(closed.status).toBe(200)
      expect((await ada.call('GET', image)).status).toBe(404)
    })

    test('a person changes their own name and picture, in every workspace they are in', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      await world.paid(home.id, 'pro')
      const made = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second' })).body

      const renamed = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { name: '  Ada Lovelace ' })
      expect(renamed.status).toBe(200)
      expect(renamed.body.user).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', image: null })
      expect(renamed.body.workspaces).toHaveLength(2)
      const places: Record<string, string>[] = [{}, { 'x-workspace': made.id }]
      for (const headers of places) {
        const workspace = await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, headers)
        expect(workspace.body.viewer.name).toBe('Ada Lovelace')
        const members = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS, undefined, headers)
        expect(members.body.data.map((member: any) => member.name)).toEqual(['Ada Lovelace'])
      }

      const pictured = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: SMALL })
      const one: string = pictured.body.user.image
      expect(one.startsWith(FILES)).toBe(true)
      expect((await ada.call('GET', one)).status).toBe(200)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.viewer.image).toBe(one)
      expect(pictured.body.user.name).toBe('Ada Lovelace')

      const swapped = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: OTHER })
      const two: string = swapped.body.user.image
      expect((await ada.call('GET', one)).status).toBe(404)
      expect((await ada.call('GET', two)).status).toBe(200)

      const cleared = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: null })
      expect(cleared.body.user.image).toBeNull()
      expect((await ada.call('GET', two)).status).toBe(404)

      const bad = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: FAKE_IMAGE_PNG })
      expect(bad.status).toBe(422)
      const nameless = await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { name: '   ' })
      expect(nameless.status).toBe(422)
    })

    test('the same picture for a person and for a workspace is two files', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const face: string = (await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: SMALL })).body.user.image
      const mark: string = (await ada.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL })).body.image
      expect(face).not.toBe(mark)
      await ada.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { image: null })
      expect((await ada.call('GET', mark)).status).toBe(200)
    })

    test('an API key makes no workspace and changes no person, and a key may set the picture', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const key = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI', access: 'full' })
      expect(key.status).toBe(200)
      const program = world.browser()
      const bearer = { authorization: `Bearer ${key.body.token}` }
      expect((await program.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'By key' }, bearer)).status).toBe(403)
      expect((await program.call('PATCH', API_PATHS.DASHBOARD_ACCOUNT, { name: 'By key' }, bearer)).status).toBe(403)
      const pictured = await program.call('PATCH', API_PATHS.DASHBOARD_WORKSPACE, { image: SMALL }, bearer)
      expect(pictured.status).toBe(200)
      expect(pictured.body.image.startsWith(FILES)).toBe(true)
    })

    test('the free plan has no teammates: nobody is invited, and an invitation waits while the plan has no seat', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      expect(home.limits.find((limit: any) => limit.id === 'members')).toMatchObject({ used: 1, limit: 1 })
      const refused = await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'member' })
      expect(refused.status).toBe(403)
      expect(refused.body.error.code).toBe('member_limit')

      await world.paid(home.id, 'pro')
      const invited = await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'member' })
      expect(invited.status).toBe(200)
      expect(await world.overdue(home.id, 'pro')).toBe(true)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')

      const linus = world.browser()
      await linus.signIn('linus@example.com')
      expect(await joinedInvitations(linus.call)).toEqual([409])
      const alone = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(alone.body.workspaces.map((entry: any) => entry.name)).toEqual(["linus's workspace"])
      const team = await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS)
      expect(team.body.data.map((member: any) => [member.email, member.status]).sort()).toEqual([
        ['ada@example.com', 'active'],
        ['linus@example.com', 'invited'],
      ])

      await world.paid(home.id, 'pro')
      expect(await joinedInvitations(linus.call)).toEqual([200])
      const joined = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(joined.body.workspaces.map((entry: any) => entry.name).sort()).toEqual([
        "ada's workspace",
        "linus's workspace",
      ])
    })

    test('a plan that ends for good takes the teammates and the open invitations with it, and a late payment does not', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      await world.paid(home.id, 'pro')
      for (const email of ['linus@example.com', 'grace@example.com']) {
        expect((await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email, role: 'admin' })).status).toBe(200)
      }
      const linus = world.browser()
      await linus.signIn('linus@example.com')
      expect(await joinedInvitations(linus.call)).toEqual([200])
      expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body).toMatchObject({ id: home.id, viewer: { role: 'admin' } })
      const teamOf = async () =>
        (await ada.call('GET', API_PATHS.DASHBOARD_MEMBERS)).body.data
          .map((member: any) => [member.email, member.role, member.status])
          .sort()
      const whole = [
        ['ada@example.com', 'owner', 'active'],
        ['grace@example.com', 'admin', 'invited'],
        ['linus@example.com', 'admin', 'active'],
      ]
      expect(await teamOf()).toEqual(whole)
      const personOf = async (person: typeof ada) =>
        (await person.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.id as string
      const made = await ada.call('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'Server', access: 'full' })
      const server = (await world.store.get('api_keys', home.id, made.body.id))!
      await world.store.putMany('api_keys', [
        { ...server, id: 'key_ada', hash: 'ada', name: 'Program of Ada', personId: await personOf(ada) },
        { ...server, id: 'key_linus', hash: 'linus', name: 'Program of Linus', personId: await personOf(linus) },
      ])
      const keysOf = async () =>
        (await ada.call('GET', API_PATHS.DASHBOARD_API_KEYS)).body.data.map((key: any) => key.name).sort()

      await world.overdue(home.id, 'pro')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
      expect(await teamOf()).toEqual(whole)
      expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home.id)
      await world.paid(home.id, 'pro')
      expect(await teamOf()).toEqual(whole)
      expect(await keysOf()).toEqual(['Program of Ada', 'Program of Linus', 'Server'])

      await world.paid(home.id, null)
      expect(await keysOf()).toEqual(['Program of Ada', 'Server'])
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.plan.id).toBe('free')
      expect(await teamOf()).toEqual([['ada@example.com', 'owner', 'active']])
      const left = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(left.body.workspaces.map((entry: any) => [entry.name, entry.role])).toEqual([["linus's workspace", 'owner']])
      const grace = world.browser()
      await grace.signIn('grace@example.com')
      expect((await grace.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces.map((entry: any) => entry.name)).toEqual(["grace's workspace"])

      await world.paid(home.id, 'pro')
      expect(await teamOf()).toEqual([['ada@example.com', 'owner', 'active']])
      await world.paid(home.id, null)
      expect(await teamOf()).toEqual([['ada@example.com', 'owner', 'active']])
    })

    test('a second workspace whose plan ends is locked and loses its teammates', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      const id: string = (await ada.call('POST', API_PATHS.DASHBOARD_WORKSPACE, { name: 'Second', planId: 'pro' })).body.id
      const inside = { 'x-workspace': id }
      await world.paid(id, 'pro')
      expect((await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'member' }, inside)).status).toBe(200)
      const linus = world.browser()
      await linus.signIn('linus@example.com')
      expect(await joinedInvitations(linus.call)).toEqual([200])
      expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(id)

      await world.overdue(id, 'pro')
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).body.plan.id).toBe('none')
      const held = await linus.call('GET', API_PATHS.DASHBOARD_DOMAINS)
      expect([held.status, held.body.error.code]).toEqual([403, 'limit_reached'])
      expect((await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces.map((entry: any) => entry.id)).toContain(id)

      await world.paid(id, null)
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE, undefined, inside)).body.plan.id).toBe('none')
      const team = await world.store.list('members', { workspaceId: id, limit: 10, offset: 0 })
      expect(team.rows.map((member) => [member.email, member.role])).toEqual([['ada@example.com', 'owner']])
      const left = await linus.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      expect(left.body.workspaces.map((entry: any) => entry.name)).toEqual(["linus's workspace"])
      expect((await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id).toBe(home.id)
    })

    test('someone who joins the workspace they were invited to works there, beside their own', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const home = (await ada.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body
      await world.store.put('workspaces', {
        ...(await world.store.get('workspaces', home.id, home.id))!,
        plan: { id: 'pro', name: 'Pro', limits: {}, renewsAt: Date.now() + 86_400_000 },
        name: 'Engines',
        named: true,
      })
      const invited = await ada.call('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'member' })
      expect(invited.status).toBe(200)
      const linus = world.browser()
      await linus.signIn('linus@example.com')
      expect((await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)).body).toMatchObject({ named: false, viewer: { role: 'owner' } })
      expect(await joinedInvitations(linus.call)).toEqual([200])
      const seen = await linus.call('GET', API_PATHS.DASHBOARD_WORKSPACE)
      expect(seen.body).toMatchObject({ id: home.id, name: 'Engines', named: true, viewer: { role: 'member' } })
    })
  })
}

describe('rows from before workspaces had a picture', () => {
  test('get no picture and count as named, twice over, and a newer row keeps what it has', async () => {
    const db = sqliteD1()
    const store = d1DashboardStore(db)
    const insert = db.raw.query(
      'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    const older = { id: 'ws_old', workspaceId: 'ws_old', createdAt: 1, updatedAt: 1, name: 'Old', slug: 'old' }
    const newer = { ...older, id: 'ws_new', workspaceId: 'ws_new', name: 'New', image: 'img_0123456789abcdef01234567.webp', named: false }
    insert.run('workspaces', 'ws_old', 'ws_old', 1, 1, '', JSON.stringify(older))
    insert.run('workspaces', 'ws_new', 'ws_new', 1, 1, '', JSON.stringify(newer))
    expect((await store.get('workspaces', 'ws_old', 'ws_old'))?.named).toBeUndefined()
    const backfill = readFileSync(
      join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', '0032_workspace_identity.sql'),
      'utf8',
    )
    db.raw.exec(backfill)
    db.raw.exec(backfill)
    expect(await store.get('workspaces', 'ws_old', 'ws_old')).toMatchObject({ image: null, named: true, name: 'Old' })
    expect(await store.get('workspaces', 'ws_new', 'ws_new')).toMatchObject({
      image: 'img_0123456789abcdef01234567.webp',
      named: false,
    })
  })
})
