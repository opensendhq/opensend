import { DOMAIN, openEmailWorld, STORES, WORKSPACE } from '#api-test/open-email-world'
import { openEmailLooked } from '#api/lib/dashboard/open-email-looks'
import { API_PATHS } from '#api/constants/api-paths'
import { describe, expect, test } from 'bun:test'
import { fillPath } from '#api/constants/paths'

type World = ReturnType<typeof openEmailWorld>

const MINUTE = 60_000
const HOUR = 60 * MINUTE

const verify = ({ call }: World, id: string) =>
  call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, { id }))
const publish = ({ call }: World, id: string, body: unknown = {}) =>
  call('POST', fillPath(API_PATHS.DASHBOARD_DOMAIN_PUBLISH, { id }), body)
const dnsOf = async ({ call }: World, id: string) =>
  (await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN_DNS, { id }))).body
const shown = async ({ call }: World, id: string) =>
  (await call('GET', fillPath(API_PATHS.DASHBOARD_DOMAIN, { id }))).body
const looked = ({ store, ports, openEmail }: World) =>
  openEmailLooked({ store, ports, platform: null }, openEmail!)
const mxOf = (domain: any) => domain.records.filter(({ type }: any) => type === 'MX')
const hooksSet = ({ api }: World) =>
  api.made(`PUT /api/v1/mailboxes/${api.state.identities[0]!.id}/message-webhook`).length

describe.each(Object.keys(STORES))(
  'receiving for a domain at OpenEmail on the %s store',
  (kind) => {
    test('is off at first, is turned on from here, and says which record is left to add', async () => {
      const world = openEmailWorld(kind)
      const { api, domainAdded } = world
      const { id, records } = await domainAdded()
      expect(mxOf({ records })).toEqual([])
      expect(await dnsOf(world, id)).toMatchObject({
        connected: true,
        zone: null,
        state: 'unmanaged',
        candidates: [],
        error: null,
      })

      const done = await publish(world, id)
      expect(done.status).toBe(200)
      expect(done.body).toMatchObject({
        outcome: 'published',
        zoneName: null,
        connectionId: null,
        written: [],
        kept: 0,
        conflicts: [],
        failures: [],
        left: [],
      })
      expect(done.body).not.toHaveProperty('event')
      expect(api.made(`PATCH /api/v1/domains/${DOMAIN}`).map(({ body }) => body)).toEqual([
        { sendOnly: false },
      ])
      expect(mxOf(done.body.domain)).toEqual([
        expect.objectContaining({
          host: '@',
          value: 'smtp.open.email',
          priority: 10,
          status: 'pending',
        }),
      ])
      expect(done.body.domain.status).toBe('verified')
      expect(done.body.domain.events.at(-1)).toMatchObject({
        title: 'Receiving turned on',
        detail: expect.stringContaining('Add the MX record'),
      })
      expect(await dnsOf(world, id)).toMatchObject({ connected: true, zone: null, state: 'ready' })

      const again = await publish(world, id)
      expect(again.body.domain.events).toHaveLength(done.body.domain.events.length)
      expect(api.made(`PATCH /api/v1/domains/${DOMAIN}`)).toHaveLength(1)
    })

    test('takes no mail away from the service it goes to now, whatever is asked', async () => {
      const world = openEmailWorld(kind)
      const { api, dns, domainAdded } = world
      const { id } = await domainAdded()
      dns.mx[DOMAIN] = ['1 aspmx.l.google.com.', '5 alt1.aspmx.l.google.com.']
      for (const body of [{}, { replace: true }]) {
        const kept = await publish(world, id, body)
        expect(kept.status).toBe(200)
        expect(kept.body.conflicts).toEqual([
          expect.objectContaining({
            name: DOMAIN,
            type: 'MX',
            kind: 'foreign_mx',
            found: ['1 aspmx.l.google.com', '5 alt1.aspmx.l.google.com'],
            replaceable: false,
            detail: expect.stringContaining('goes to another mail service. Nothing was changed.'),
          }),
        ])
      }
      expect(api.made(`PATCH /api/v1/domains/${DOMAIN}`)).toHaveLength(0)
      expect((await dnsOf(world, id)).state).toBe('unmanaged')
      expect((await shown(world, id)).events.map(({ title }: any) => title)).not.toContain(
        'Receiving turned on',
      )
    })

    test.each([
      ['no MX record', []],
      ['a record that says the domain takes no mail', ['0 .']],
      ['the record of OpenEmail itself', ['10 smtp.open.email.']],
      ['the host the domain has there', ['10 MX.acme.test.']],
    ])('is turned on over %s', async (_name, standing) => {
      const world = openEmailWorld(kind)
      const { api, dns, domainAdded } = world
      const { id } = await domainAdded()
      api.state.domains[0]!.mxHost = 'mx.acme.test'
      dns.mx[DOMAIN] = standing
      expect((await publish(world, id)).body.conflicts).toEqual([])
      expect(api.state.domains[0]!.sendOnly).toBe(false)
    })

    test('stays off while nobody can say where the mail goes now, and while OpenEmail settles a change', async () => {
      const world = openEmailWorld(kind)
      const { api, dns, domainAdded } = world
      const { id } = await domainAdded()
      dns.down = true
      const unseen = await publish(world, id)
      expect(unseen.status).toBe(409)
      expect(unseen.body.error).toMatchObject({
        code: 'dns_refused',
        message: expect.stringContaining('could not be looked up'),
      })
      expect(api.made(`PATCH /api/v1/domains/${DOMAIN}`)).toHaveLength(0)

      dns.down = false
      api.state.settling.push(DOMAIN)
      const settling = await publish(world, id)
      expect(settling.status).toBe(409)
      expect(settling.body.error.message).toContain('still settling a change of this domain')
      api.state.settling = []
      expect((await publish(world, id)).status).toBe(200)
    })

    test('waits until OpenEmail has the domain', async () => {
      const world = openEmailWorld(kind)
      const made = await world.call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
      expect(await dnsOf(world, made.body.id)).toMatchObject({ connected: false, state: null })
      const refused = await publish(world, made.body.id)
      expect(refused.status).toBe(409)
      expect(refused.body.error.message).toContain('does not have this domain yet')
    })

    test('has no DNS connection to offer, and says so', async () => {
      const { call } = openEmailWorld(kind)
      expect((await call('GET', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS)).body).toMatchObject({
        data: [],
        connected: false,
        connectable: false,
      })
      expect((await call('POST', API_PATHS.DASHBOARD_DOMAIN_CONNECTIONS, {})).status).toBe(409)
    })
  },
)

describe.each(Object.keys(STORES))(
  'a domain at OpenEmail is looked at by itself on the %s store',
  (kind) => {
    test('and turns verified once its records are out, with nobody asking', async () => {
      const world = openEmailWorld(kind)
      const { api, call, clock } = world
      const { body } = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
      clock.now += MINUTE
      await looked(world)
      expect((await shown(world, body.id)).records.map(({ id }: any) => id)).toEqual([
        'txt-ownership',
      ])

      api.publish(DOMAIN, 'ownership')
      clock.now += 3 * MINUTE
      await looked(world)
      expect((await shown(world, body.id)).records.length).toBeGreaterThan(1)
      expect(api.state.identities).toHaveLength(1)

      api.publish(DOMAIN, 'send')
      clock.now += 3 * MINUTE
      await looked(world)
      const verified = await shown(world, body.id)
      expect(verified.status).toBe('verified')
      expect(verified.events.at(-1)).toMatchObject({ status: 'verified' })
    })

    test('tells the webhooks of the workspace when it does', async () => {
      const world = openEmailWorld(kind)
      const { api, call, clock, outbox } = world
      await call('POST', API_PATHS.DASHBOARD_WEBHOOKS, {
        url: 'https://hooks.acme.test/in',
        events: ['domain.updated'],
      })
      await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
      api.publish(DOMAIN, 'ownership')
      api.publish(DOMAIN, 'send')
      clock.now += 3 * MINUTE
      await looked(world)
      expect(
        outbox.posts.filter(({ body }) => body.includes('domain.updated')).length,
      ).toBeGreaterThan(0)
    })

    test('often while its MX record is waited for, and twice a day once all is well', async () => {
      const world = openEmailWorld(kind)
      const { api, clock, domainAdded } = world
      const { id } = await domainAdded()
      const checks = () => api.made(`POST /api/v1/domains/${DOMAIN}/dns/check`).length
      await publish(world, id)
      const before = checks()
      clock.now += 3 * MINUTE
      await looked(world)
      expect(checks()).toBe(before + 1)

      api.publish(DOMAIN, 'receive')
      clock.now += 3 * MINUTE
      await looked(world)
      expect(mxOf(await shown(world, id))).toEqual([
        expect.objectContaining({ status: 'verified' }),
      ])
      const settled = checks()
      clock.now += HOUR
      await looked(world)
      expect(checks()).toBe(settled)
      clock.now += 12 * HOUR
      await looked(world)
      expect(checks()).toBe(settled + 1)
    })

    test('without setting its webhooks each time, and sets them again after half a day', async () => {
      const world = openEmailWorld(kind)
      const { api, clock, domainAdded } = world
      const { id } = await domainAdded()
      await publish(world, id)
      const before = hooksSet(world)
      for (let turn = 0; turn < 3; turn += 1) {
        clock.now += 3 * MINUTE
        await looked(world)
      }
      expect(hooksSet(world)).toBe(before)
      api.state.identities[0]!.messageWebhook = null
      clock.now += 12 * HOUR
      await looked(world)
      expect(hooksSet(world)).toBe(before + 1)
      expect(api.state.identities[0]!.messageWebhook).not.toBeNull()
    })

    test('and says so in its history when OpenEmail refuses the look', async () => {
      const world = openEmailWorld(kind)
      const { api, clock, domainAdded } = world
      const { id } = await domainAdded()
      api.state.key = 'another key'
      clock.now += 13 * HOUR
      await looked(world)
      const refused = await shown(world, id)
      expect(refused.status).toBe('verified')
      expect(refused.events.at(-1).title).toBe('The check was refused')
      expect(
        (await world.store.rows('domains', { workspaceId: WORKSPACE, limit: 50, offset: 0 })).some(
          (row) => row.id === id,
        ),
      ).toBe(true)
    })

    test('with a word about one that only receives there', async () => {
      const world = openEmailWorld(kind)
      const { api, call } = world
      api.publish(DOMAIN, 'ownership')
      api.publish(DOMAIN, 'send')
      api.state.domains.push({
        domain: DOMAIN,
        sendVerified: false,
        sendHold: null,
        sendOnly: false,
        receiveOnly: true,
      })
      const made = await call('POST', API_PATHS.DASHBOARD_DOMAINS, { name: DOMAIN })
      expect(made.body).toMatchObject({ status: 'pending' })
      expect(made.body.events.at(-1).detail).toContain('only receives at OpenEmail')
      api.state.domains[0]!.receiveOnly = false
      expect((await verify(world, made.body.id)).body.status).toBe('verified')
    })
  },
)
