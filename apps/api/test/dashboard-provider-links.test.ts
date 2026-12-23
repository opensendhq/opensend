import { afterEach, describe, expect, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { fillPath } from '#api/constants/paths'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { memoryFiles } from '#api/lib/dashboard/files'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { totpCodeAt, totpStepAt } from '#api/lib/dashboard/totp'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const PASSWORD = 'Correct-horse-9'
const ADA = 'ada@example.com'
const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

const githubSays = (id: number, email: string): void => {
  globalThis.fetch = (async (input: any) => {
    const url = typeof input === 'string' ? input : (input.url ?? String(input))
    if (url.startsWith('https://github.com/login/oauth/access_token')) {
      return Response.json({ access_token: 'gh-token', token_type: 'bearer', scope: 'user:email' })
    }
    if (url.startsWith('https://api.github.com/user/emails')) {
      return Response.json([{ email, primary: true, verified: true }])
    }
    if (url.startsWith('https://api.github.com/user')) {
      return Response.json({ id, login: `user-${id}`, name: `User ${id}`, email: null, avatar_url: '' })
    }
    return new Response('not stubbed', { status: 599 })
  }) as typeof fetch
}

const worldOf = (kind: string) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = {
    AUTH_SECRET: SECRET,
    APP_URL: APP,
    API_URL: API,
    AUTH_PASSWORDS: 'on',
    GITHUB_CLIENT_ID: 'github-client',
    GITHUB_CLIENT_SECRET: 'github-secret',
    ...(db ? { DB: db } : {}),
  }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    files: memoryFiles(),
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const auth = createDashboardAuth(env, store, ports)!
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => auth,
    platform: () => null,
  })
  const codeIn = (to: string): string =>
    /\b(\d{6})\b/.exec(sent.findLast((mail) => mail.to === to)?.text ?? '')?.[1] ?? ''
  let browsers = 0
  const browser = () => {
    browsers += 1
    const address = `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (method: string, path: string, body?: unknown) => {
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': address,
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(jar.size ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') } : {}),
          },
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
        env,
      )
      for (const cookie of answer.headers.getSetCookie()) {
        const [pair = ''] = cookie.split(';')
        const at = pair.indexOf('=')
        if (!pair.slice(at + 1) || /max-age=0/i.test(cookie)) jar.delete(pair.slice(0, at))
        else jar.set(pair.slice(0, at), pair.slice(at + 1))
      }
      const text = await answer.text()
      return { status: answer.status, body: text.startsWith('{') ? JSON.parse(text) : null }
    }
    const signIn = async (email: string) => {
      await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeIn(email) })
      expect(done.status).toBe(200)
      return (await call('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.user.id as string
    }
    const through = async (id: number, email: string): Promise<string | null> => {
      githubSays(id, email)
      const begun = await call('POST', API_PATHS.DASHBOARD_AUTH_SOCIAL, { provider: 'github', callbackURL: `${APP}/` })
      const state = new URL(begun.body.url).searchParams.get('state') ?? ''
      const back = fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, { provider: 'github' })
      await call('GET', `${back}?code=c&state=${encodeURIComponent(state)}`)
      globalThis.fetch = realFetch
      const account = await call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      return account.status === 200 ? (account.body.user.id as string) : null
    }
    return { call, signIn, through }
  }
  const turnedOn = async (call: ReturnType<typeof browser>['call']) => {
    const started = await call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
    const secret = started.body.secret as string
    const code = await totpCodeAt(secret, totpStepAt(Date.now()))
    const done = await call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, { code })
    expect(done.status).toBe(200)
  }
  return { auth, browser, codeIn, turnedOn }
}

type World = ReturnType<typeof worldOf>
type Browser = ReturnType<World['browser']>

const secured: Record<string, (world: World, ada: Browser) => Promise<unknown>> = {
  'the address moves': async (world, ada) => {
    await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL, { email: 'ada@safe.example' })
    const code = world.codeIn('ada@safe.example')
    const moved = await ada.call('POST', API_PATHS.DASHBOARD_ACCOUNT_EMAIL_VERIFY, { email: 'ada@safe.example', code })
    expect(moved.status).toBe(200)
  },
  'the person signs out everywhere else': async (_world, ada) => {
    const done = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_OUT_OTHERS, {})
    expect(done.status).toBe(200)
  },
  'a new password is set': async (world) => {
    expect(await world.auth.setPassword(ADA, PASSWORD)).toBe(true)
  },
  'two-factor authentication is turned on': async (world, ada) => {
    await world.turnedOn(ada.call)
  },
  'the server resets two-factor authentication': async (world, ada) => {
    await world.turnedOn(ada.call)
    expect(await world.browser().through(666, ADA)).toBeNull()
    expect(await world.auth.resetTwoFactor(ADA)).toBe(true)
  },
}

describe.each(['memory', 'd1'])('an account of a provider linked by somebody else (%s)', (kind) => {
  test.each(Object.keys(secured))('no longer opens the account once %s', async (what) => {
    const world = worldOf(kind)
    const ada = world.browser()
    const id = await ada.signIn(ADA)
    const intruder = world.browser()
    expect(await intruder.through(666, ADA)).toBe(id)

    expect(await world.browser().through(666, 'mallory@evil.example')).toBe(id)
    await secured[what]!(world, ada)

    expect((await intruder.call('GET', API_PATHS.DASHBOARD_ACCOUNT)).status).toBe(401)
    const stranger = await world.browser().through(666, 'mallory@evil.example')
    expect(stranger).not.toBeNull()
    expect(stranger).not.toBe(id)
  })

  test('the person comes back with their own as soon as it has the address of the account', async () => {
    const world = worldOf(kind)
    const ada = world.browser()
    const id = await ada.through(1, ADA)
    await secured['the address moves']!(world, ada)
    expect(await world.browser().through(1, 'ada@safe.example')).toBe(id)
    expect(await world.browser().through(1, 'ada@other.example')).toBe(id)
  })

  test('a password stays when the other ways in end', async () => {
    const world = worldOf(kind)
    const ada = world.browser()
    await ada.signIn(ADA)
    await world.auth.setPassword(ADA, PASSWORD)
    const back = world.browser()
    const signed = () => back.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD, { email: ADA, password: PASSWORD })
    expect((await signed()).status).toBe(200)
    expect((await back.call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_OUT_OTHERS, {})).status).toBe(200)
    expect((await signed()).status).toBe(200)
  })
})
