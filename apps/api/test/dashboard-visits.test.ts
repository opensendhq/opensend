import { afterEach, beforeEach, describe, expect, mock, setSystemTime, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_HOUSEKEEPING } from '#api/constants/dashboard-emails'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_VISIT_KEEP_MS,
  DASHBOARD_VISIT_NO_PLACE,
  DASHBOARD_VISIT_PER_NETWORK,
  dashboardVisitClient,
} from '#api/constants/dashboard-visits'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { totpCodeAt, totpStepAt } from '#api/lib/dashboard/totp'
import {
  edgePlaceOf,
  forgetVisitPlaces,
  ip2geoLocator,
  placeOfIp2Geo,
  visitAddressIsPublic,
} from '#api/lib/dashboard/visit-place'
import {
  visitBotOf,
  visitCampaignOf,
  visitDetailsOf,
  visitPathOf,
  visitReferrerOf,
  visitSurfaceOf,
} from '#api/lib/dashboard/visits'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
  DashboardSystemMail,
} from '#api/types/interfaces/dashboard'
import type { DashboardVisitPlace, DashboardVisitRow } from '#api/types/interfaces/dashboard-visits'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const APP = 'http://localhost:1111'
const SITE = 'http://localhost:5555'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const BASE: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, SITE_URL: SITE, API_URL: API }
const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const MAC_SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
const WINDOWS_EDGE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'
const WINDOWS_FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'
const WINDOWS_OPERA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0'
const LINUX_FIREFOX = 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0'
const CHROMEBOOK =
  'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1'
const IPHONE_FIREFOX =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15'
const IPAD_SAFARI =
  'Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const ANDROID_TABLET =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const ANDROID_SAMSUNG =
  'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36'
const CURL = 'curl/8.7.1'
const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
const HEADLESS =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36'

const PRISTINA: DashboardVisitPlace = {
  ...DASHBOARD_VISIT_NO_PLACE,
  countryCode: 'XK',
  countryName: 'Kosovo',
  city: 'Pristina',
  latitude: 42.66,
  longitude: 21.17,
  timezone: 'Europe/Belgrade',
  asnNumber: 21246,
  asnName: 'IPKO',
}

const IP2GEO_ANSWER = {
  success: true,
  message: 'ok',
  code: 200,
  data: {
    ip: '93.184.216.34',
    type: 'ipv4',
    is_eu: true,
    continent: {
      name: 'Europe',
      code: 'eu',
      country: {
        name: 'Germany',
        code: 'de',
        subdivision: { name: 'Hesse', code: 'HE' },
        city: {
          name: 'Frankfurt am Main',
          latitude: 50.1155,
          longitude: 8.6842,
          postal_code: '60313',
          timezone: { name: 'Europe/Berlin', time_now: null },
        },
        flag: { emoji: 'x' },
      },
    },
    registered_country: { name: 'Germany', code: 'de' },
    asn: { number: 3320, name: 'Deutsche Telekom AG' },
  },
}

const visitsOf = async (store: DashboardStore): Promise<DashboardVisitRow[]> =>
  (
    await store.list(DASHBOARD_COLLECTIONS.VISITS, {
      workspaceId: DASHBOARD_GLOBAL_SCOPE,
      limit: 1000,
      offset: 0,
      oldestFirst: true,
    })
  ).rows

let logged: unknown[][] = []

beforeEach(() => {
  forgetVisitPlaces()
  logged = []
  spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void logged.push(args))
})

afterEach(() => {
  setSystemTime()
  mock.restore()
})

const worldOf = (kind: string, extra: DashboardEnv = {}, changes: Partial<DashboardPorts> = {}) => {
  const db = kind === 'd1' ? sqliteD1() : undefined
  const env: DashboardEnv = { ...BASE, ...extra, ...(db ? { DB: db } : {}) }
  const store = db ? d1DashboardStore(db) : memoryDashboardStore()
  const sent: DashboardSystemMail[] = []
  const started = Date.now()
  const clock = {
    moved: 0,
    get ahead() {
      return this.moved
    },
    set ahead(value: number) {
      this.moved = value
      setSystemTime(new Date(started + value))
    },
  }
  clock.ahead = 0
  const now = () => Date.now()
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now,
    sign: (value) => signedWith(SECRET, value),
    appUrl: APP,
    apiUrl: API,
    siteUrl: SITE,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
    ...changes,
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

  const browser = (agent: string = MAC_CHROME, from: string = '', country: string | null = 'DE') => {
    browsers += 1
    const address = from || `203.0.113.${browsers}`
    const jar = new Map<string, string>()
    const call = async (
      method: string,
      path: string,
      body?: unknown,
      headers: Record<string, string> = {},
    ) => {
      const plain = typeof body === 'string'
      const answer = await app.fetch(
        new Request(`${API}${path}`, {
          method,
          redirect: 'manual',
          headers: {
            origin: APP,
            'cf-connecting-ip': address,
            'user-agent': agent,
            'accept-language': 'de-DE,de;q=0.9,en;q=0.8',
            ...(country === null ? {} : { 'cf-ipcountry': country }),
            ...(body === undefined ? {} : { 'content-type': plain ? 'text/plain' : 'application/json' }),
            ...(jar.size
              ? { cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; ') }
              : {}),
            ...headers,
          },
          body: body === undefined ? undefined : plain ? body : JSON.stringify(body),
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
      const text = await answer.text()
      let parsed: any = null
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        parsed = text
      }
      return { status: answer.status, body: parsed }
    }
    const codeFor = (email: string): string => {
      const mail = [...sent].reverse().find((entry) => entry.to === email && /sign-in code/.test(entry.subject))
      return /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1] ?? ''
    }
    const signIn = async (email: string) => {
      const asked = await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      expect(asked.status).toBe(200)
      const done = await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp: codeFor(email) })
      expect(done.status).toBe(200)
    }
    const visit = (input: Record<string, unknown>, origin: string = SITE) =>
      call('POST', API_PATHS.DASHBOARD_VISITS, JSON.stringify(input), { origin })
    return { call, signIn, visit, address }
  }

  return { browser, store, ports, clock, now, db, env }
}

describe('what a visit says about the browser', () => {
  test.each([
    ['Chrome on a Mac', MAC_CHROME, 'chrome', 'macos', 'desktop'],
    ['Safari on a Mac', MAC_SAFARI, 'safari', 'macos', 'desktop'],
    ['Edge on Windows', WINDOWS_EDGE, 'edge', 'windows', 'desktop'],
    ['Firefox on Windows', WINDOWS_FIREFOX, 'firefox', 'windows', 'desktop'],
    ['Opera on Windows', WINDOWS_OPERA, 'opera', 'windows', 'desktop'],
    ['Firefox on Linux', LINUX_FIREFOX, 'firefox', 'linux', 'desktop'],
    ['Chrome on a Chromebook', CHROMEBOOK, 'chrome', 'chromeos', 'desktop'],
    ['Safari on an iPhone', IPHONE_SAFARI, 'safari', 'ios', 'mobile'],
    ['Chrome on an iPhone', IPHONE_CHROME, 'chrome', 'ios', 'mobile'],
    ['Firefox on an iPhone', IPHONE_FIREFOX, 'firefox', 'ios', 'mobile'],
    ['Safari on an iPad', IPAD_SAFARI, 'safari', 'ios', 'tablet'],
    ['Chrome on an Android phone', ANDROID_CHROME, 'chrome', 'android', 'mobile'],
    ['Chrome on an Android tablet', ANDROID_TABLET, 'chrome', 'android', 'tablet'],
    ['Samsung Internet on a phone', ANDROID_SAMSUNG, 'samsung', 'android', 'mobile'],
    ['a command line client', CURL, 'other', 'other', 'other'],
    ['no name at all', '', 'other', 'other', 'other'],
  ])('reads the kinds of %s', (_, agent, browser, system, device) => {
    expect<unknown>(dashboardVisitClient(agent)).toEqual({ browser, system, device })
  })

  test('reads the names and versions too, with the maker and model of a phone', async () => {
    expect(await visitDetailsOf(MAC_CHROME)).toEqual({
      browserName: 'Chrome',
      browserVersion: '131.0.0.0',
      engineName: 'Blink',
      engineVersion: '131.0.0.0',
      osName: 'Mac OS',
      osVersion: '10.15.7',
      deviceVendor: 'Apple',
      deviceModel: 'Macintosh',
      cpuArch: null,
    })
    expect(await visitDetailsOf(ANDROID_CHROME)).toMatchObject({
      browserName: 'Chrome',
      osName: 'Android',
      osVersion: '14',
      deviceVendor: 'Google',
      deviceModel: 'Pixel 8',
    })
    expect(await visitDetailsOf(WINDOWS_FIREFOX)).toMatchObject({ browserName: 'Firefox', osName: 'Windows', cpuArch: 'amd64' })
    expect(await visitDetailsOf('')).toMatchObject({ browserName: null, osName: null })
    expect(await visitDetailsOf('x'.repeat(5000))).toMatchObject({ browserName: null })
  })
})

describe('which visits are bots', () => {
  test('a crawler, a script and a headless browser are told by their name', () => {
    expect(visitBotOf(GOOGLEBOT, false, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'google', reason: 'agent' })
    expect(visitBotOf(CURL, false, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'script', reason: 'agent' })
    expect(visitBotOf(HEADLESS, false, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'automation', reason: 'agent' })
    expect(visitBotOf('SomeCrawler/1.0', false, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'other', reason: 'agent' })
    expect(visitBotOf('', false, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'other', reason: 'agent' })
  })

  test('a browser that says it is driven by a program is automation', () => {
    expect(visitBotOf(MAC_CHROME, true, DASHBOARD_VISIT_NO_PLACE)).toEqual({ bot: 'automation', reason: 'automation' })
  })

  test('a network of a host is a datacenter, and a relay that hides people is not', () => {
    const hetzner = { ...DASHBOARD_VISIT_NO_PLACE, asnNumber: 24940, asnName: 'Hetzner Online GmbH' }
    const named = { ...DASHBOARD_VISIT_NO_PLACE, asnNumber: 99999, asnName: 'Example Hosting Ltd' }
    const relay = { ...DASHBOARD_VISIT_NO_PLACE, asnNumber: 13335, asnName: 'Cloudflare hosting' }
    const home = { ...DASHBOARD_VISIT_NO_PLACE, asnNumber: 3320, asnName: 'Deutsche Telekom AG' }
    expect(visitBotOf(MAC_CHROME, false, hetzner)).toEqual({ bot: null, reason: 'datacenter' })
    expect(visitBotOf(MAC_CHROME, false, named)).toEqual({ bot: null, reason: 'datacenter' })
    expect(visitBotOf(MAC_CHROME, false, relay)).toEqual({ bot: null, reason: null })
    expect(visitBotOf(MAC_CHROME, false, home)).toEqual({ bot: null, reason: null })
  })
})

describe('the page of a visit', () => {
  test('keeps the path alone, without the query or the hash', () => {
    expect(visitPathOf('/pricing?plan=pro#faq')).toBe('/pricing')
    expect(visitPathOf('/docs/sending#batch')).toBe('/docs/sending')
    expect(visitPathOf(' /blog ')).toBe('/blog')
    expect(visitPathOf('pricing')).toBeNull()
    expect(visitPathOf('https://evil.test/')).toBeNull()
    expect(visitPathOf('')).toBeNull()
    expect(visitPathOf(`/${'a'.repeat(900)}`)?.length).toBe(512)
  })

  test.each([
    ['/', 'site'],
    ['/pricing', 'site'],
    ['/dashboards', 'site'],
    ['/docs', 'docs'],
    ['/docs/sending/batch', 'docs'],
    ['/blog/why-we-built-it', 'blog'],
    ['/auth', 'sign-in'],
    ['/sign-in', 'sign-in'],
    ['/invitation', 'sign-in'],
    ['/setup', 'sign-in'],
    ['/reset-password', 'sign-in'],
    ['/dashboard', 'dashboard'],
    ['/dashboard/emails/em_1', 'dashboard'],
    ['/dashboard/authorize', 'dashboard'],
  ])('%s is on the %s', (path, surface) => {
    expect<string>(visitSurfaceOf(path)).toBe(surface)
  })

  test('keeps where the visitor came from, without its query', () => {
    expect(visitReferrerOf('https://www.google.com/search?q=email+api')).toEqual(['https://www.google.com/search', 'google.com'])
    expect(visitReferrerOf('https://news.ycombinator.com/item?id=1')).toEqual(['https://news.ycombinator.com/item', 'news.ycombinator.com'])
    expect(visitReferrerOf('android-app://com.slack/')).toEqual([null, null])
    expect(visitReferrerOf('not a web address')).toEqual([null, null])
    expect(visitReferrerOf(undefined)).toEqual([null, null])
  })

  test('reads the campaign from the address it landed on, and nothing else of its query', () => {
    expect(visitCampaignOf('?utm_source=newsletter&utm_medium=email&utm_campaign=launch&utm_term=api&utm_content=hero&token=secret')).toEqual({
      utmSource: 'newsletter',
      utmMedium: 'email',
      utmCampaign: 'launch',
      utmTerm: 'api',
      utmContent: 'hero',
    })
    expect(visitCampaignOf('?ref=producthunt').utmSource).toBe('producthunt')
    expect(visitCampaignOf(`?utm_source=${'x'.repeat(500)}`).utmSource?.length).toBe(128)
    expect(visitCampaignOf(undefined)).toEqual({ utmSource: null, utmMedium: null, utmCampaign: null, utmTerm: null, utmContent: null })
  })
})

describe('where a visit came from', () => {
  test('an address of a home network or a phone is public, and one of a private network is not', () => {
    for (const address of ['93.184.216.34', '203.0.113.7', '2a01:4f8:c17:1::1', '2001:db8::5']) {
      expect([address, visitAddressIsPublic(address)]).toEqual([address, true])
    }
    for (const address of ['10.0.0.1', '127.0.0.1', '192.168.1.20', '172.20.0.5', '169.254.1.1', '100.64.0.1', '0.0.0.0', '224.0.0.1', '256.1.1.1', '::1', '::', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', 'localhost']) {
      expect([address, visitAddressIsPublic(address)]).toEqual([address, false])
    }
  })

  test('reads every part of an ip2geo answer, with codes in capitals', () => {
    expect(placeOfIp2Geo(IP2GEO_ANSWER)).toEqual({
      countryCode: 'DE',
      countryName: 'Germany',
      regionCode: 'HE',
      regionName: 'Hesse',
      city: 'Frankfurt am Main',
      postalCode: '60313',
      latitude: 50.1155,
      longitude: 8.6842,
      timezone: 'Europe/Berlin',
      continentCode: 'EU',
      asnNumber: 3320,
      asnName: 'Deutsche Telekom AG',
      isEu: true,
    })
  })

  test('places a network of Kosovo in Kosovo, where ip2geo files it under another country', () => {
    const answer = structuredClone(IP2GEO_ANSWER)
    answer.data.asn = { number: 21246, name: 'IPKO' }
    answer.data.continent.country.code = 'rs'
    expect(placeOfIp2Geo(answer)).toMatchObject({ countryCode: 'XK', countryName: 'Kosovo', city: null, asnNumber: 21246 })
    const registered = structuredClone(IP2GEO_ANSWER)
    registered.data.asn = { number: 5000, name: 'Somewhere' }
    registered.data.continent.country.code = 'rs'
    registered.data.registered_country.code = 'al'
    expect(placeOfIp2Geo(registered)?.countryCode).toBe('XK')
    const serbia = structuredClone(IP2GEO_ANSWER)
    serbia.data.asn = { number: 8400, name: 'Telekom Srbija' }
    serbia.data.continent.country.code = 'rs'
    serbia.data.registered_country.code = 'rs'
    expect(placeOfIp2Geo(serbia)?.countryCode).toBe('RS')
  })

  test('an answer that failed or has the wrong shape is no place', () => {
    expect(placeOfIp2Geo({ success: false, data: IP2GEO_ANSWER.data })).toBeNull()
    expect(placeOfIp2Geo({ success: true, data: null })).toBeNull()
    expect(placeOfIp2Geo('nope')).toBeNull()
    expect(placeOfIp2Geo({ success: true, data: { continent: { country: { code: 7, city: [] } } } })).toEqual({
      ...DASHBOARD_VISIT_NO_PLACE,
      isEu: null,
    })
  })

  test('reads what the edge says about a request, and the country header alone when it says nothing else', () => {
    const request = new Request(API, { headers: { 'cf-ipcountry': 'FR' } })
    Reflect.set(request, 'cf', {
      country: 'NL',
      city: 'Amsterdam',
      region: 'North Holland',
      regionCode: 'NH',
      postalCode: '1012',
      latitude: '52.37403',
      longitude: '4.88969',
      timezone: 'Europe/Amsterdam',
      continent: 'EU',
      asn: 1136,
      asOrganization: 'KPN B.V.',
      isEUCountry: '1',
    })
    expect(edgePlaceOf(request)).toEqual({
      countryCode: 'NL',
      countryName: null,
      regionCode: 'NH',
      regionName: 'North Holland',
      city: 'Amsterdam',
      postalCode: '1012',
      latitude: 52.37403,
      longitude: 4.88969,
      timezone: 'Europe/Amsterdam',
      continentCode: 'EU',
      asnNumber: 1136,
      asnName: 'KPN B.V.',
      isEu: true,
    })
    expect(edgePlaceOf(new Request(API, { headers: { 'cf-ipcountry': 'fr' } }))).toEqual({ ...DASHBOARD_VISIT_NO_PLACE, countryCode: 'FR' })
    expect(edgePlaceOf(new Request(API, { headers: { 'cf-ipcountry': 'XX' } }))).toBeNull()
    expect(edgePlaceOf(new Request(API, { headers: { 'cf-ipcountry': 'T1' } }))).toBeNull()
    expect(edgePlaceOf(new Request(API))).toBeNull()
  })

  test('asks ip2geo with its key, remembers the answer, and says nothing when it cannot answer', async () => {
    expect(ip2geoLocator({})).toBeNull()
    expect(ip2geoLocator({ IP2GEO_API_URL: 'api.ip2geo.test' })).toBeNull()
    const asked: Request[] = []
    let reply: () => Response = () => Response.json(IP2GEO_ANSWER)
    spyOn(globalThis, 'fetch').mockImplementation((async (input: RequestInfo | URL, init?: RequestInit) => {
      asked.push(new Request(input, init))
      return reply()
    }) as typeof fetch)
    const locator = ip2geoLocator({ IP2GEO_API_URL: 'api.ip2geo.test/', IP2GEO_SECRET_KEY: 'ip2geo-key' })
    expect((await locator?.locate('93.184.216.34'))?.city).toBe('Frankfurt am Main')
    expect((await locator?.locate('93.184.216.34'))?.city).toBe('Frankfurt am Main')
    expect(asked).toHaveLength(1)
    expect(asked[0]?.url).toBe('https://api.ip2geo.test/convert?ip=93.184.216.34')
    expect(asked[0]?.headers.get('x-api-key')).toBe('ip2geo-key')
    reply = () => new Response('busy', { status: 503 })
    expect(await locator?.locate('198.51.100.9')).toBeNull()
    expect(await locator?.locate('198.51.100.9')).toBeNull()
    expect(asked).toHaveLength(2)
    reply = () => {
      throw new Error('the network is down')
    }
    expect(await locator?.locate('198.51.100.10')).toBeNull()
    expect(logged.map(([, event]) => event)).toContain('visit_place_unavailable')
  })
})

for (const kind of ['memory', 'd1']) {
  describe(`visits recorded by the API, on the ${kind} store`, () => {
    test('a page of the site is recorded with all there is to know about it', async () => {
      const world = worldOf(kind, {}, { locator: { locate: async () => PRISTINA } })
      const reader = world.browser(MAC_CHROME, '93.184.216.34')
      const answer = await reader.visit({
        path: '/pricing?plan=pro',
        entry: true,
        referrer: 'https://www.google.com/search?q=email+api',
        search: '?utm_source=newsletter&utm_campaign=launch&token=secret',
        language: 'de-DE',
        timezone: 'Europe/Berlin',
        screenWidth: 1512,
        screenHeight: 982,
        viewportWidth: 1280,
        viewportHeight: 800,
        pixelRatio: 2,
        query: '?plan=pro&token=secret&code=123456',
        title: 'Pricing',
        host: 'opensend.sh',
        viewId: 'view-1',
        tabId: 'tab-1',
        languages: ['de-DE', 'en', 'not a language'],
        timezoneOffset: -60,
        colorDepth: 30,
        orientation: 'landscape-primary',
        touchPoints: 0,
        cores: 10,
        memory: 8,
        prefersDark: true,
        reducedMotion: false,
        standalone: false,
        cookies: true,
        doNotTrack: false,
        privacyControl: true,
        online: true,
        connection: '4g',
        downlink: 10,
        roundTrip: 50,
        saveData: false,
        navigation: 'navigate',
        protocol: 'h2',
        firstByteMs: 120,
        readyMs: 480,
        loadMs: 900,
        historyLength: 2,
        hints: {
          brands: ['Chromium 131', 'Google Chrome 131'],
          mobile: false,
          platform: 'macOS',
          platformVersion: '15.1.0',
          model: '',
          architecture: 'arm',
          bitness: '64',
        },
      })
      expect(answer.status).toBe(204)
      const [visit] = await visitsOf(world.store)
      expect(visit).toEqual({
        id: expect.stringMatching(/^vis_/),
        workspaceId: '_',
        createdAt: world.now(),
        updatedAt: world.now(),
        userId: null,
        surface: 'site',
        path: '/pricing',
        entry: true,
        referrer: 'https://www.google.com/search',
        referrerHost: 'google.com',
        previousPath: null,
        utmSource: 'newsletter',
        utmMedium: null,
        utmCampaign: 'launch',
        utmTerm: null,
        utmContent: null,
        ip: '93.184.216.34',
        ...PRISTINA,
        placeSource: 'ip2geo',
        userAgent: MAC_CHROME,
        browser: 'chrome',
        system: 'macos',
        device: 'desktop',
        browserName: 'Chrome',
        browserVersion: '131.0.0.0',
        engineName: 'Blink',
        engineVersion: '131.0.0.0',
        osName: 'Mac OS',
        osVersion: '10.15.7',
        deviceVendor: 'Apple',
        deviceModel: 'Macintosh',
        cpuArch: null,
        language: 'de-DE',
        browserTimezone: 'Europe/Berlin',
        screenWidth: 1512,
        screenHeight: 982,
        viewportWidth: 1280,
        viewportHeight: 800,
        pixelRatio: 2,
        isBot: false,
        botReason: null,
        bot: null,
        query: 'plan=pro&token=%5Bhidden%5D&code=%5Bhidden%5D',
        title: 'Pricing',
        host: 'opensend.sh',
        viewId: 'view-1',
        tabId: 'tab-1',
        languages: ['de-DE', 'en'],
        timezoneOffset: -60,
        colorDepth: 30,
        orientation: 'landscape-primary',
        touchPoints: 0,
        cores: 10,
        memory: 8,
        prefersDark: true,
        reducedMotion: false,
        standalone: false,
        cookies: true,
        doNotTrack: false,
        privacyControl: true,
        online: true,
        connection: '4g',
        downlink: 10,
        roundTrip: 50,
        saveData: false,
        navigation: 'navigate',
        protocol: 'h2',
        firstByteMs: 120,
        readyMs: 480,
        loadMs: 900,
        historyLength: 2,
        hintBrands: ['Chromium 131', 'Google Chrome 131'],
        hintMobile: false,
        hintPlatform: 'macOS',
        hintPlatformVersion: '15.1.0',
        hintModel: null,
        hintArchitecture: 'arm',
        hintBitness: '64',
        colo: null,
        httpProtocol: null,
        tlsVersion: null,
        tcpRoundTrip: null,
        acceptLanguage: 'de-DE,de;q=0.9,en;q=0.8',
      })
      expect(JSON.stringify(visit)).not.toContain('secret')
      expect(JSON.stringify(visit)).not.toContain('123456')
    })

    test('a page opened inside the app keeps the page before it, and no referrer or campaign', async () => {
      const world = worldOf(kind)
      const reader = world.browser()
      await reader.visit({ path: '/', entry: true, referrer: 'https://news.example/', search: '?utm_source=a' })
      await reader.visit({ path: '/docs', previous: '/?x=1', referrer: 'https://other.example/', search: '?utm_source=b' })
      const [first, second] = await visitsOf(world.store)
      expect(first).toMatchObject({ entry: true, referrerHost: 'news.example', utmSource: 'a', previousPath: null })
      expect(second).toMatchObject({
        entry: false,
        surface: 'docs',
        referrer: null,
        referrerHost: null,
        utmSource: null,
        previousPath: '/',
      })
    })

    test('without ip2geo the place comes from the edge, and the language from the browser', async () => {
      const world = worldOf(kind)
      const reader = world.browser(IPHONE_SAFARI, '93.184.216.34', 'FR')
      await reader.visit({ path: '/blog' })
      const [visit] = await visitsOf(world.store)
      expect(visit).toMatchObject({
        countryCode: 'FR',
        city: null,
        placeSource: 'edge',
        surface: 'blog',
        browser: 'safari',
        device: 'mobile',
        browserName: 'Mobile Safari',
        deviceModel: 'iPhone',
        language: 'de-DE',
        browserTimezone: null,
        screenWidth: null,
      })
    })

    test('ip2geo is not asked about an address of a private network, and a visit with no place has none', async () => {
      const asked: string[] = []
      const world = worldOf(kind, {}, {
        locator: {
          locate: async (address) => {
            asked.push(address)
            return PRISTINA
          },
        },
      })
      await world.browser(MAC_CHROME, '10.0.0.5', null).visit({ path: '/' })
      const [visit] = await visitsOf(world.store)
      expect(asked).toEqual([])
      expect(visit).toMatchObject({ ip: '10.0.0.5', countryCode: null, placeSource: null })
    })

    test('a signed-in person is named on every page they open, and nobody else is', async () => {
      const world = worldOf(kind)
      const ada = world.browser(MAC_CHROME, '93.184.216.34')
      await ada.visit({ path: '/', entry: true })
      await ada.signIn('ada@example.com')
      const account = await ada.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      await ada.visit({ path: '/dashboard', previous: '/auth' }, APP)
      await ada.visit({ path: '/pricing', previous: '/dashboard' })
      const stranger = world.browser(WINDOWS_FIREFOX, '198.51.100.4')
      await stranger.visit({ path: '/', entry: true })
      const visits = await visitsOf(world.store)
      expect(visits.map((visit) => [visit.path, visit.userId])).toEqual([
        ['/', null],
        ['/dashboard', account.body.user.id],
        ['/pricing', account.body.user.id],
        ['/', null],
      ])
      const pages = (
        await world.store.list(DASHBOARD_COLLECTIONS.ACTIVITY, {
          workspaceId: DASHBOARD_GLOBAL_SCOPE,
          limit: 100,
          offset: 0,
          oldestFirst: true,
        })
      ).rows
      expect(pages.map((page) => [page.kind, page.path, page.userId, page.visitId])).toEqual([
        ['page', '/dashboard', account.body.user.id, visits[1]?.id],
        ['page', '/pricing', account.body.user.id, visits[2]?.id],
      ])
    })

    test('a sign-in that waits for its two-factor code is nobody until the code', async () => {
      const world = worldOf(kind)
      const ada = world.browser()
      await ada.signIn('ada@example.com')
      const setup = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP, {})
      const enabled = await ada.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE, {
        code: await totpCodeAt(setup.body.secret, totpStepAt(world.now())),
      })
      expect(enabled.status).toBe(200)
      world.clock.ahead += DAY
      const later = world.browser(WINDOWS_EDGE)
      await later.signIn('ada@example.com')
      await later.visit({ path: '/auth' })
      const passed = await later.call('POST', API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY, {
        code: await totpCodeAt(setup.body.secret, totpStepAt(world.now())),
      })
      expect(passed.status).toBe(200)
      await later.visit({ path: '/dashboard' }, APP)
      const account = await later.call('GET', API_PATHS.DASHBOARD_ACCOUNT)
      const visits = await visitsOf(world.store)
      expect(visits.map((visit) => visit.userId)).toEqual([null, account.body.user.id])
    })

    test('a bot is kept, and marked', async () => {
      const world = worldOf(kind)
      await world.browser(GOOGLEBOT).visit({ path: '/docs' })
      await world.browser(MAC_CHROME).visit({ path: '/', automated: true })
      const visits = await visitsOf(world.store)
      expect(visits.map((visit) => [visit.isBot, visit.bot, visit.botReason])).toEqual([
        [true, 'google', 'agent'],
        [true, 'automation', 'automation'],
      ])
    })

    test('a page from another site is refused, and nothing is kept', async () => {
      const world = worldOf(kind)
      const reader = world.browser()
      const foreign = await reader.visit({ path: '/' }, 'https://evil.example')
      expect([foreign.status, foreign.body.error.code]).toEqual([403, 'origin_refused'])
      const none = await reader.call('POST', API_PATHS.DASHBOARD_VISITS, JSON.stringify({ path: '/' }), { origin: '' })
      expect(none.status).toBe(403)
      expect(await visitsOf(world.store)).toEqual([])
    })

    test('a visit that is not one is refused, and names what is wrong', async () => {
      const world = worldOf(kind)
      const reader = world.browser()
      const cases: [string, string][] = [
        ['not json', ''],
        [JSON.stringify({}), 'path'],
        [JSON.stringify({ path: 'pricing' }), 'path'],
        [JSON.stringify({ path: '/', screenWidth: -1 }), 'screenWidth'],
        [JSON.stringify({ path: '/', pixelRatio: 99 }), 'pixelRatio'],
        [JSON.stringify({ path: '/', entry: 'yes' }), 'entry'],
        [JSON.stringify({ path: '/', referrer: 'x'.repeat(9000) }), ''],
      ]
      for (const [body, field] of cases) {
        const answer = await reader.call('POST', API_PATHS.DASHBOARD_VISITS, body, { origin: SITE })
        expect([body.slice(0, 40), answer.status]).toEqual([body.slice(0, 40), 422])
        if (field) expect(JSON.stringify(answer.body)).toContain(field)
      }
      expect(await visitsOf(world.store)).toEqual([])
    })

    test(`one network is kept to ${DASHBOARD_VISIT_PER_NETWORK} pages a minute, and the next minute starts again`, async () => {
      const world = worldOf(kind)
      world.clock.ahead += 60_000 - (Date.now() % 60_000) + 1000
      const flood = world.browser(MAC_CHROME, '93.184.216.34')
      for (let index = 0; index < DASHBOARD_VISIT_PER_NETWORK + 5; index += 1) {
        expect((await flood.visit({ path: `/page-${index}` })).status).toBe(204)
      }
      await world.browser(MAC_CHROME, '198.51.100.4').visit({ path: '/other' })
      expect(await visitsOf(world.store)).toHaveLength(DASHBOARD_VISIT_PER_NETWORK + 1)
      world.clock.ahead += 2 * MINUTE
      await flood.visit({ path: '/later' })
      expect(await visitsOf(world.store)).toHaveLength(DASHBOARD_VISIT_PER_NETWORK + 2)
    })

    test('a server of one own records nothing, and still answers', async () => {
      const world = worldOf(kind, {}, { selfHosted: true })
      expect((await world.browser().visit({ path: '/' })).status).toBe(204)
      expect(await visitsOf(world.store)).toEqual([])
    })

    test('a visit that cannot be written does not fail the page', async () => {
      const world = worldOf(kind)
      spyOn(world.store, 'insert').mockImplementation(async () => {
        throw new Error('the table is gone')
      })
      expect((await world.browser().visit({ path: '/' })).status).toBe(204)
      expect(logged.map(([, event]) => event)).toContain('visit_unrecorded')
    })

    test('visits older than a year are removed, and newer ones stay', async () => {
      const world = worldOf(kind)
      await world.browser().visit({ path: '/' })
      world.clock.ahead += DASHBOARD_VISIT_KEEP_MS - DAY
      await world.browser().visit({ path: '/later' })
      await tidyOldRows(world.store, world.now() + 2 * DAY)
      expect((await visitsOf(world.store)).map((visit) => visit.path)).toEqual(['/later'])
      expect(DASHBOARD_HOUSEKEEPING.some((rule) => rule.collection === 'visits')).toBe(true)
    })
  })
}

describe('the migrations for visits', () => {
  const migration = (name: string): string =>
    readFileSync(join(import.meta.dir, '..', 'src', 'db', 'dashboard-migrations', name), 'utf8')

  test('let the cleanup of old visits use the index by age', () => {
    const db = sqliteD1()
    db.raw.exec(migration('0034_visits.sql'))
    const plan = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT rowid FROM dashboard_rows WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits') AND collection = ? AND created_at < ? LIMIT ?",
      )
      .all('visits', 5, 10) as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_age')
  })

  test('read the visits of one network through the index on the network', () => {
    const db = sqliteD1()
    db.raw.exec(migration('0038_visit_networks.sql'))
    const plan = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = 'visits' AND json_extract(data, '$.ip') = ? ORDER BY created_at DESC LIMIT ?",
      )
      .all('93.184.216.34', 10) as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_visit_network')
  })

  test('fill the new fields of the visits already kept, and leave newer ones alone', () => {
    const db = sqliteD1()
    db.raw
      .query("INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ('visits', '_', 'vis_old', 1, 1, '', ?), ('visits', '_', 'vis_new', 2, 2, '', ?)")
      .run(
        JSON.stringify({ path: '/' }),
        JSON.stringify({ path: '/docs', query: 'a=1', title: 'Docs', cookies: true, hintMobile: false, colo: 'FRA' }),
      )
    db.raw.exec(migration('0044_activity.sql'))
    const rows = db.raw.query("SELECT id, data FROM dashboard_rows WHERE collection = 'visits' ORDER BY id").all() as {
      id: string
      data: string
    }[]
    const [fresh, kept] = rows.map((row) => JSON.parse(row.data))
    expect(fresh).toMatchObject({ path: '/docs', query: 'a=1', title: 'Docs', cookies: true, colo: 'FRA' })
    expect(fresh.tlsVersion).toBeUndefined()
    expect(kept).toMatchObject({ path: '/', query: null, title: null, hintBrands: null, acceptLanguage: null })
  })

  test('read the activity of one person through its own index, newest first', () => {
    const db = sqliteD1()
    db.raw.exec(migration('0044_activity.sql'))
    const plan = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT a.id FROM dashboard_rows a WHERE a.collection = 'activity' AND json_extract(a.data, '$.userId') = ? ORDER BY a.created_at DESC, a.rowid DESC LIMIT ? OFFSET ?",
      )
      .all('usr_1', 10, 0) as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_activity_user')
  })

  test('read the visits of one person through the index on the person', () => {
    const db = sqliteD1()
    const plan = db.raw
      .query(
        "EXPLAIN QUERY PLAN SELECT data FROM dashboard_rows WHERE collection = ? AND json_extract(data, '$.userId') = ? ORDER BY created_at ASC, rowid ASC LIMIT ?",
      )
      .all('visits', 'usr_1', 10) as { detail: string }[]
    expect(plan.map((step) => step.detail).join(' ')).toContain('dashboard_rows_user')
  })
})
