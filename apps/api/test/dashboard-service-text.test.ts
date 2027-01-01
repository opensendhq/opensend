import { cloudflareWorld, letter as cloudflareLetter } from '#api-test/cloudflare-world'
import { letter as openEmailLetter, openEmailWorld } from '#api-test/open-email-world'
import { amazonWorld, letter as amazonLetter } from '#api-test/amazon-ses-world'
import { API_PATHS } from '#api/constants/api-paths'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

const EMAILS = API_PATHS.DASHBOARD_EMAILS
const HTML =
  '<h1>Your order is on its way</h1><p><a href="https://acme.test/track?id=7&amp;by=mail">Track it</a></p>'
const TEXT = 'Your order is on its way\n\nTrack it [https://acme.test/track?id=7&by=mail]'

interface Left {
  text?: string
  html?: string
}

const SERVICES: Record<
  string,
  () => Promise<{
    call: (method: string, path: string, body?: unknown) => Promise<{ status: number; body: any }>
    letter: Record<string, unknown>
    left: () => Left
  }>
> = {
  OpenEmail: async () => {
    const world = openEmailWorld('memory')
    await world.domainAdded()
    return {
      call: world.call,
      letter: openEmailLetter,
      left: () => world.api.sent().at(-1)!.body as Left,
    }
  },
  'Cloudflare Email': async () => {
    const world = cloudflareWorld('memory')
    await world.domainAdded()
    return {
      call: world.call,
      letter: cloudflareLetter,
      left: () => world.api.state.sends.at(-1)!.body as Left,
    }
  },
  'Amazon SES': async () => {
    const world = amazonWorld('memory')
    await world.ready()
    const left = (): Left => {
      const { Text, Html } = (world.api.state.sends.at(-1) as any).body.Content.Simple.Body
      return { text: Text?.Data, html: Html?.Data }
    }
    return { call: world.call, letter: amazonLetter, left }
  },
}

describe.each(Object.keys(SERVICES))('an email with no text of its own through %s', (service) => {
  test('leaves with the words of its HTML, and our row keeps what was given', async () => {
    const { call, letter, left } = await SERVICES[service]!()
    const { text: _text, ...rest } = letter
    const sent = await call('POST', EMAILS, { ...rest, html: HTML })
    expect(sent.status).toBe(200)
    expect(left().text).toBe(TEXT)
    expect(left().html).toContain('Your order is on its way')
    const held = await call('GET', fillPath(API_PATHS.DASHBOARD_EMAIL, { id: sent.body.id }))
    expect(held.body).toMatchObject({ text: null, html: HTML })
  })

  test('leaves as it is when it has one, or when there is only text', async () => {
    const { call, letter, left } = await SERVICES[service]!()
    expect((await call('POST', EMAILS, { ...letter, html: HTML, text: 'Mine' })).status).toBe(200)
    expect(left().text).toBe('Mine')
    const { html: _html, ...rest } = letter
    expect((await call('POST', EMAILS, { ...rest, text: 'Only words' })).status).toBe(200)
    expect(left()).toMatchObject({ text: 'Only words' })
    expect(left().html).toBeUndefined()
  })
})

describe('the text of an email whose clicks are counted here', () => {
  test('keeps the address as it was written, while the HTML leads through this server', async () => {
    const world = openEmailWorld('memory')
    const { id } = await world.domainAdded()
    await world.call('PATCH', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }), {
      openTracking: true,
      clickTracking: true,
    })
    const { text: _text, ...rest } = openEmailLetter
    expect((await world.call('POST', EMAILS, { ...rest, html: HTML })).status).toBe(200)
    const { text, html } = world.api.sent().at(-1)!.body as Left
    expect(text).toBe(TEXT)
    expect(html).toContain('/v1/links/')
    expect(html).not.toContain('https://acme.test/track')
  })
})
