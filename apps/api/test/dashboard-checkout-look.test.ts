import { afterEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_SYSTEM_DARK, DASHBOARD_SYSTEM_LIGHT } from '#api/constants/dashboard-system-mail'
import { checkoutParams } from '#api/lib/dashboard/billing-stripe'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { APP, networkBack, ORIGIN, stripeWorld } from '#api-test/stripe-world'

process.env.VITE_PUBLIC_BACKEND_URL ??= ORIGIN
const PACKAGES = join(import.meta.dir, '../../../packages')
const { createTRPCClient } = await import(Bun.resolveSync('@trpc/client', join(PACKAGES, 'client')))
const { dashboardLinks } = await import(join(PACKAGES, 'client/lib/dashboard-links'))
const kept = { window: Reflect.get(globalThis, 'window'), document: Reflect.get(globalThis, 'document') }

const lookWith = (ground: string, logo: string) => ({
  background_color: ground,
  button_color: DASHBOARD_SYSTEM_LIGHT.button,
  border_style: 'rounded',
  font_family: 'inter',
  logo: { type: 'url', url: `${APP}${logo}` },
})
const LOOKS = {
  light: lookWith(DASHBOARD_SYSTEM_LIGHT.page, '/brand/logo.png'),
  dark: lookWith(DASHBOARD_SYSTEM_DARK.page, '/brand/logo-dark.png'),
}

afterEach(() => {
  networkBack()
  for (const [name, value] of Object.entries(kept)) {
    if (value === undefined) Reflect.deleteProperty(globalThis, name)
    else Reflect.set(globalThis, name, value)
  }
})

const lookAt = (world: Awaited<ReturnType<typeof stripeWorld>>, url: string) =>
  (world.stripe.sessionOf(url) as any).asked.branding_settings

const appIn = (theme: keyof typeof LOOKS, world: Awaited<ReturnType<typeof stripeWorld>>) => {
  const asked: URL[] = []
  Reflect.set(globalThis, 'window', { location: { origin: APP } })
  Reflect.set(globalThis, 'document', {
    documentElement: { classList: { contains: (name: string) => name === theme } },
  })
  const ask = async (address: string, init: RequestInit) => {
    asked.push(new URL(address, APP))
    return world.app.fetch(new Request(address, init), world.env)
  }
  return { asked, client: createTRPCClient({ links: dashboardLinks(ask) }) }
}

describe('the look of a checkout', () => {
  test.each(['', 'managed'])('is ours, and dark for a request that asks for it, with the tax "%s"', async (tax) => {
    const world = await stripeWorld('memory', tax)
    const askedWith = async (query: string) => {
      const answer = await world.call('POST', `${API_PATHS.DASHBOARD_BILLING_CHECKOUT}${query}`, { planId: 'pro' })
      expect(answer.status).toBe(200)
      return lookAt(world, answer.body.url)
    }
    for (const query of ['', '?theme=light', '?theme=system', '?theme=', '?theme=DARK&dark=1']) {
      expect([query, await askedWith(query)]).toEqual([query, LOOKS.light])
    }
    expect(await askedWith('?theme=dark')).toEqual(LOOKS.dark)
  })

  test.each(['light', 'dark'] as const)('is the one the app has while it is %s, also when the assistant opens it', async (theme) => {
    const world = await stripeWorld()
    const { asked, client } = appIn(theme, world)
    const { url } = await client.billing.checkout.mutate({ planId: 'pro' })
    expect(lookAt(world, url)).toEqual(LOOKS[theme])
    await client.ask.send.mutate({ messages: [], run: { call: 'billing.checkout', input: { planId: 'max' } } })
    const last = world.stripe.sessions.find(({ status }) => status === 'open')
    expect(last!.url).not.toBe(url)
    expect(lookAt(world, last!.url as string)).toEqual(LOOKS[theme])
    await client.billing.portal.mutate({})
    await client.workspace.get.query({})
    expect(asked.map(({ searchParams }) => searchParams.get('theme'))).toEqual(
      theme === 'dark' ? ['dark', 'dark', null, null] : [null, null, null, null],
    )
  })

  test('leaves out a logo that nobody but the computer it stands on can open', () => {
    for (const appUrl of ['http://localhost:1111', null]) {
      const { branding_settings: look } = checkoutParams(
        { secretKey: '', webhookSecret: '', tax: 'managed' },
        {
          workspaceId: 'ws_1',
          customerId: 'cus_1',
          planId: 'pro',
          interval: 'month',
          returnUrl: APP,
          backUrl: APP,
          look: checkoutLookOf({ appUrl }),
        },
        { plan: 'price_1', extra: null },
      )
      const { logo, ...rest } = LOOKS.light
      expect(logo).toBeDefined()
      expect(look).toEqual(rest as never)
    }
  })
})
