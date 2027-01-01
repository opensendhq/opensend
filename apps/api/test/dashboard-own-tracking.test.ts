import type {
  DashboardOutgoing,
  DashboardPorts,
  DashboardSendTracking,
} from '#api/types/interfaces/dashboard'
import {
  DOMAIN,
  ENV as OPEN_EMAIL_ENV,
  STORES,
  WORKSPACE,
  openEmailWorld,
} from '#api-test/open-email-world'
import {
  API,
  ENV as CLOUDFLARE_ENV,
  SECRET,
  SUB,
  cloudflareWorld,
} from '#api-test/cloudflare-world'
import { withOwnTracking } from '#api/lib/dashboard/own-tracking'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { API_PATHS } from '#api/constants/api-paths'
import { signedWith } from '#api/lib/dashboard/seal'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

const BOTH: DashboardSendTracking = { opens: true, clicks: true }
const OPENS: DashboardSendTracking = { opens: true, clicks: false }
const CLICKS: DashboardSendTracking = { opens: false, clicks: true }
const PIXEL =
  /<img src="(https:\/\/api\.opensend\.test\/v1\/opens\/[\w.-]+)" alt="" width="1" height="1" [^>]+\/>/
const LINK = /https:\/\/api\.opensend\.test\/v1\/links\/[\w.-]+/g

const portsWith = (more: Partial<DashboardPorts> = {}): DashboardPorts => ({
  ...dashboardPorts(),
  apiUrl: API,
  tracksHere: true,
  sign: (value) => signedWith(SECRET, value),
  ...more,
})

const written = async (html: string | null, tracking = BOTH, ports = portsWith(), id = 'em_1') => {
  const letter = {
    email: { id, workspaceId: 'ws_1', html, text: 'Plain' },
  } as unknown as DashboardOutgoing
  const [given] = await withOwnTracking(ports, [letter], tracking)
  return given!.email.html
}

const addressIn = (link: string): string =>
  atob(link.split('.').at(-2)!.replaceAll('-', '+').replaceAll('_', '/'))

describe('the copy of an email that is counted here', () => {
  test('gets a picture before its end and its links signed, and everything else stays as it was written', async () => {
    const html =
      '<html><body class="a"><p>Hi <a class="x" href="https://acme.test/a?b=1&amp;c=2" target=_blank>there</a></p></body></html>'
    const counted = (await written(html))!
    const [link] = counted.match(LINK)!
    expect(addressIn(link!)).toBe('https://acme.test/a?b=1&c=2')
    const pixel = PIXEL.exec(counted)![0]
    expect(counted).toBe(
      html.replace('https://acme.test/a?b=1&amp;c=2', link!).replace('</body>', `${pixel}</body>`),
    )
    expect(await written(html)).toBe(counted)
    expect(await written(html, OPENS)).toBe(html.replace('</body>', `${pixel}</body>`))
    expect(await written(html, CLICKS)).toBe(html.replace('https://acme.test/a?b=1&amp;c=2', link!))
    expect(await written(html, BOTH, portsWith(), 'em_2')).not.toBe(counted)
  })

  test('is the letter itself where nobody counts here, nothing is switched on or there is no HTML', async () => {
    const html = '<a href="https://acme.test">There</a>'
    for (const ports of [
      portsWith({ tracksHere: false }),
      portsWith({ apiUrl: null }),
      portsWith({ sign: async () => '' }),
    ]) {
      expect(await written(html, BOTH, ports)).toBe(html)
    }
    expect(await written(html, { opens: false, clicks: false })).toBe(html)
    expect(await written(null)).toBeNull()
    const broken = portsWith({ sign: () => Promise.reject(new Error('no key')) })
    expect(await written(html, BOTH, broken)).toBe(html)
  })

  test('leaves a link alone that is no web address, says its own address, asks for it or is one of ours', async () => {
    const long = `https://acme.test/${'a'.repeat(1_600)}`
    for (const html of [
      '<a href="mailto:ada@example.com">Write</a>',
      '<a href="tel:+491234">Call</a>',
      '<a href="#top">Up</a>',
      '<a href="/relative">There</a>',
      '<a href="{{link}}">There</a>',
      '<a href="https://exa mple.test/">There</a>',
      '<a href="https://">There</a>',
      '<a name="top">Up</a>',
      '<a href="https://acme.test/">https://acme.test/</a>',
      '<a href="https://acme.test/x"><b>acme.test/x</b></a>',
      '<a href="https://acme.test/x">www.acme.test</a>',
      '<a data-no-track href="https://acme.test/">There</a>',
      '<a href="https://acme.test/" data-nm-no-track="true">There</a>',
      `<a href="${API}/v1/unsubscribe/ws_1.con_1.0123">Unsubscribe</a>`,
      `<a href="${API}/v1/links/ws_1.em_0.aHR0.0123">Quoted</a>`,
      `<a href="${long}">There</a>`,
      '<!--[if mso]><a href="https://acme.test/">There</a><![endif]-->',
      '<a href="https://acme.test/">never closed',
      '<a href="https://acme.test/',
      '<abbr href="https://acme.test/">There</abbr>',
    ]) {
      expect(await written(html, CLICKS)).toBe(html)
    }
  })

  test('reads a link however it is written', async () => {
    for (const [html, address] of [
      ["<A HREF='https://acme.test/a'>There</A>", 'https://acme.test/a'],
      ['<a href=https://acme.test/a>There</a>', 'https://acme.test/a'],
      [
        '<a\n  style="color:red"\n  href = "https://acme.test/a"\n>There</a>',
        'https://acme.test/a',
      ],
      [
        '<a data-href="https://wrong.test" href="HTTPS://acme.test/a">There</a>',
        'HTTPS://acme.test/a',
      ],
      [
        '<a href="https://acme.test/?q=a&#38;r=%C3%BC&copy=1">There</a>',
        'https://acme.test/?q=a&r=%C3%BC&copy=1',
      ],
      [
        '<!--[if !mso]><!--><a href="https://acme.test/a"><img src="x.png"></a><!--<![endif]-->',
        'https://acme.test/a',
      ],
      ['<a href="https://acme.test/a">The price is at acme.test now</a>', 'https://acme.test/a'],
    ] as const) {
      const links = (await written(html, CLICKS))!.match(LINK)
      expect(links).toHaveLength(1)
      expect(addressIn(links![0]!)).toBe(address)
    }
  })

  test('counts a hundred addresses at most, and one that comes again still', async () => {
    const html = Array.from(
      { length: 130 },
      (_, index) => `<a href="https://acme.test/${index}">There</a>`,
    ).join('')
    const counted = (await written(`${html}<a href="https://acme.test/7">Again</a>`, CLICKS))!
    const links = counted.match(LINK)!
    expect(links).toHaveLength(101)
    expect(links.at(-1)).toBe(links[7]!)
    expect(counted).toContain('<a href="https://acme.test/100">There</a>')
  })

  test('puts the picture at the very end of a letter without a body, and before the last of several', async () => {
    expect((await written('<p>Hi</p>', OPENS))!.replace(PIXEL, '|')).toBe('<p>Hi</p>|')
    expect((await written('<body>a</body><body>b</BODY >c', OPENS))!.replace(PIXEL, '|')).toBe(
      '<body>a</body><body>b|</BODY >c',
    )
  })
})

interface Service {
  domain: string
  world: (
    kind: string,
    more?: Record<string, string>,
  ) => {
    store: ReturnType<(typeof STORES)[string]>
    clock: { now: number }
    posted: () => any[]
    ports: DashboardPorts
    call: (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }>
    visit: (address: string, method?: string) => Promise<Response>
    domainAdded: () => Promise<{ id: string }>
    carried: () => string[]
  }
}

const SERVICES: Record<string, Service> = {
  OpenEmail: {
    domain: DOMAIN,
    world: (kind, more = {}) => {
      const env = { ...OPEN_EMAIL_ENV, ...more }
      const world = openEmailWorld(kind, env)
      return {
        ...world,
        visit: async (address, method = 'GET') =>
          world.app.fetch(new Request(address, { method }), env),
        posted: () => world.outbox.posts.map(({ body }) => JSON.parse(body)),
        carried: () => world.api.sent().map(({ body }) => String(body.html)),
      }
    },
  },
  Cloudflare: {
    domain: SUB,
    world: (kind, more = {}) => {
      const env = { ...CLOUDFLARE_ENV, ...more }
      const world = cloudflareWorld(kind, { env })
      return {
        ...world,
        visit: async (address, method = 'GET') =>
          world.app.fetch(new Request(address, { method }), env),
        posted: () => world.outbox.map(({ body }) => body),
        carried: () => world.api.state.sends.map(({ body }) => String(body.html)),
      }
    },
  },
}

const PLACES = Object.keys(SERVICES).flatMap((service) =>
  Object.keys(STORES).map((kind) => [service, kind] as const),
)

describe.each(PLACES)(
  'opens and clicks of a server that sends through %s, on the %s store',
  (service, kind) => {
    const { domain, world } = SERVICES[service]!
    const HTML = '<body><a href="https://acme.test/offer?a=1&amp;b=2">The offer</a></body>'

    const sentWith = async (
      more: Record<string, unknown> = {},
      switches: Record<string, boolean> = { openTracking: true, clickTracking: true },
    ) => {
      const here = world(kind)
      const added = await here.domainAdded()
      await here.call('PATCH', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id: added.id }), switches)
      const letter = {
        from: `Acme <hello@${domain}>`,
        to: 'ada@example.com',
        subject: 'Hi',
        html: HTML,
        text: 'Hi',
        ...more,
      }
      const answer = await here.call('POST', API_PATHS.DASHBOARD_EMAILS, letter)
      expect(answer.status).toBe(200)
      const html = here.carried().at(-1)!
      const stored = async () => (await here.store.get('emails', WORKSPACE, answer.body.id))!
      return {
        ...here,
        id: answer.body.id as string,
        html,
        stored,
        pixel: PIXEL.exec(html)?.[1] ?? '',
        link: html.match(LINK)?.[0] ?? '',
      }
    }

    test('are counted from the copy it hands over, told to a webhook, and seen in the email and the metrics', async () => {
      const sent = await sentWith()
      await sent.call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
        url: 'https://hooks.acme.test/in',
        events: ['email.opened', 'email.clicked'],
      })
      expect((await sent.stored()).html).toBe(HTML)

      const picture = await sent.visit(sent.pixel)
      expect(picture.status).toBe(200)
      expect(picture.headers.get('content-type')).toBe('image/gif')
      expect(picture.headers.get('cache-control')).toContain('no-store')
      expect(new TextDecoder().decode((await picture.bytes()).slice(0, 6))).toBe('GIF89a')
      sent.clock.now += 1_000
      const click = await sent.visit(sent.link)
      expect([click.status, click.headers.get('location')]).toEqual([
        302,
        'https://acme.test/offer?a=1&b=2',
      ])
      expect(click.headers.get('referrer-policy')).toBe('no-referrer')

      const shown = (await sent.call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.id })))
        .body
      expect(shown.status).toBe('clicked')
      expect(shown.events.slice(-2)).toMatchObject([
        { type: 'opened', detail: '' },
        { type: 'clicked', detail: 'https://acme.test/offer?a=1&b=2' },
      ])
      const told = sent.posted().filter(({ type }) => type.startsWith('email.'))
      expect(told.map(({ type, data }) => [type, data.emailId, data.detail])).toEqual([
        ['email.opened', sent.id, ''],
        ['email.clicked', sent.id, 'https://acme.test/offer?a=1&b=2'],
      ])
      const metrics = (
        await sent.call('GET', `${API_PATHS.DASHBOARD_METRICS}?range=week&domain=${domain}`)
      ).body
      expect(metrics.totals).toMatchObject({ opened: 1, clicked: 1 })
    })

    test('count once within half a minute, every time after that, and once for the rates', async () => {
      const sent = await sentWith()
      const opens = async () =>
        (await sent.stored()).events.filter(({ type }) => type === 'opened').length
      await sent.visit(sent.pixel)
      sent.clock.now += 29_000
      await sent.visit(sent.pixel)
      expect(await opens()).toBe(1)
      sent.clock.now += 2_000
      await sent.visit(sent.pixel)
      expect(await opens()).toBe(2)
      await sent.visit(sent.link, 'HEAD')
      expect((await sent.stored()).events.some(({ type }) => type === 'clicked')).toBe(false)
      const metrics = (
        await sent.call('GET', `${API_PATHS.DASHBOARD_METRICS}?range=week&domain=${domain}`)
      ).body
      expect(metrics.totals).toMatchObject({ opened: 1, clicked: 0 })
    })

    test('follow the two switches of the domain', async () => {
      const opens = await sentWith({}, { openTracking: true, clickTracking: false })
      expect([Boolean(opens.pixel), Boolean(opens.link)]).toEqual([true, false])
      const clicks = await sentWith({}, { openTracking: false, clickTracking: true })
      expect([Boolean(clicks.pixel), Boolean(clicks.link)]).toEqual([false, true])
      expect((await sentWith({}, { openTracking: false, clickTracking: false })).html).toBe(HTML)
    })

    test('lead a reader on after the email was deleted, and nowhere that nobody signed', async () => {
      const sent = await sentWith()
      await sent.store.remove('emails', WORKSPACE, sent.id)
      const click = await sent.visit(sent.link)
      expect([click.status, click.headers.get('location')]).toEqual([
        302,
        'https://acme.test/offer?a=1&b=2',
      ])
      expect((await sent.visit(sent.pixel)).status).toBe(200)

      const [workspace, email, , signature] = sent.link.split('/').at(-1)!.split('.')
      const elsewhere = btoa('https://evil.test').replaceAll('=', '')
      for (const token of [
        [workspace, email, elsewhere, signature].join('.'),
        [workspace, email, signature].join('.'),
        sent.pixel.split('/').at(-1)!,
        'nonsense',
        '...',
      ]) {
        const refused = await sent.visit(
          `${API}${fillPath(API_PATHS.DASHBOARD_TRACKED_LINK, { token })}`,
        )
        expect([refused.status, refused.headers.get('location')]).toEqual([410, null])
        expect(
          (
            await sent.visit(
              `${API}${fillPath(API_PATHS.DASHBOARD_TRACKED_OPEN, { token: `${token}0` })}`,
            )
          ).status,
        ).toBe(200)
      }
    })

    test("of an email to several people are the email's, since everybody gets the same copy", async () => {
      const sent = await sentWith({
        to: ['ada@example.com', 'bob@example.com'],
        cc: 'cy@example.com',
      })
      await sent.visit(sent.pixel)
      sent.clock.now += 60_000
      await sent.visit(sent.pixel)
      expect((await sent.stored()).events.filter(({ type }) => type === 'opened')).toHaveLength(2)
      const metrics = (
        await sent.call('GET', `${API_PATHS.DASHBOARD_METRICS}?range=week&domain=${domain}`)
      ).body
      expect(metrics.totals.opened).toBe(1)
    })

    test('are left out where nobody outside can reach the server', async () => {
      const here = world(kind, { API_URL: 'http://192.168.1.5:3000' })
      expect([here.ports.tracksHere, here.ports.untracked]).toEqual([
        false,
        service === 'OpenEmail' ? 'OpenEmail' : 'Cloudflare Email',
      ])
      expect((await here.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)).body.tracking).toBe(false)
      const there = world(kind)
      expect([there.ports.tracksHere, there.ports.untracked]).toEqual([true, null])
      expect((await there.call('GET', API_PATHS.DASHBOARD_SERVER_SENDING)).body.tracking).toBe(true)
    })
  },
)
