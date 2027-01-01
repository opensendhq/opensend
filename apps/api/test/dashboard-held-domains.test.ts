import { afterEach, beforeEach, describe, expect, setSystemTime, test } from 'bun:test'
import { dashboardAmazonSes } from '#api/lib/dashboard/amazon-ses'
import { amazonSesPortsOf } from '#api/lib/dashboard/amazon-ses-ports'
import { dashboardCloudflareEmail } from '#api/lib/dashboard/cloudflare-email'
import { cloudflareEmailPortsOf } from '#api/lib/dashboard/cloudflare-email-ports'
import { openEmailPortsOf } from '#api/lib/dashboard/open-email-ports'
import { dashboardOpenEmail } from '#api/lib/dashboard/open-email'
import { publishDomain } from '#api/lib/dashboard/domain-dns'
import {
  createDomain,
  domainCreateInput,
  domainLooked,
  removeDomain,
  verifyDomain,
} from '#api/lib/dashboard/domains'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardHash, dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { fakeAmazonSes } from '#api/testing/fake-amazon-ses'
import { fakeCloudflareEmail } from '#api/testing/fake-cloudflare-email'
import { fakeOpenEmail } from '#api/testing/fake-open-email'
import { fakePlatform } from '#api/testing/fake-platform'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardActor,
  DashboardContext,
  DashboardDomainRow,
  DashboardEnv,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'

const KEY = 'nm_live_owner'
const TOKEN = 'cf_token_that_is_forty_characters_long_x'
const OWNER = 'user_server_owner'
const GUEST = 'user_guest'
const OWNERS_SPACE = 'ws_of_the_owner'
const GUESTS_SPACE = 'ws_of_a_guest'
const OTHER = 'user_other_guest'
const OTHERS_SPACE = 'ws_of_another_guest'
const OWNERS: Record<string, string> = {
  [OWNERS_SPACE]: OWNER,
  [GUESTS_SPACE]: GUEST,
  [OTHERS_SPACE]: OTHER,
}
const HELD = 'company.test'
const FREE = 'guest.test'
const ELSEWHERE = 'elsewhere.test'
const DAY_MS = 86_400_000
const UNREACHABLE = { code: 'platform_unreachable' }
const REFUSED = {
  code: 'domain_refused',
  message: expect.stringContaining('only the owner of the server can add it here'),
}
const OWNERS_ONLY = {
  code: 'domain_refused',
  message: expect.stringContaining('Only the owner of this server can add a domain'),
}

const ENV: DashboardEnv = {
  SELF_HOSTED: 'on',
  API_URL: 'https://api.server.test',
  APP_URL: 'https://app.server.test',
  AUTH_SECRET: 'a secret that is long enough to seal with',
}

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(demoSeed(Date.now())),
  d1: () => d1DashboardStore(sqliteD1(), () => demoSeed(Date.now())),
}

const losingAnswers = (fetcher: DashboardPlatformFetch, adding = '/domains') => {
  let losing = false
  const lossy = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const adds = request.method === 'POST' && new URL(request.url).pathname.endsWith(adding)
    const answer = await fetcher(request)
    if (losing && adds) throw new TypeError('the connection was closed')
    return answer
  }) as DashboardPlatformFetch
  return {
    fetcher: lossy,
    lose: (from: boolean) => {
      losing = from
    },
  }
}

const throughPlatform = (store: DashboardStore) => {
  const api = fakePlatform(KEY, Date.now)
  const line = losingAnswers(api.fetcher)
  const env = {
    ...ENV,
    NEXTMAIL_API_KEY: KEY,
    NEXTMAIL_API_URL: 'https://platform.test',
    PLATFORM_TENANCY: 'shared',
  }
  const platform = dashboardPlatform(env, store, dashboardPorts(), {
    fetcher: line.fetcher,
    maxRetries: 0,
  })
  return {
    ports: platformPortsOf(platform, env, store),
    hold: (domain: string) => {
      api.state.domains.push({
        id: `pd_${domain}`,
        workspace: api.state.keys[KEY]!,
        domain,
        canSend: true,
        unchecked: false,
      })
    },
    holdElsewhere: (domain: string) => {
      api.state.domains.push({
        id: `pd_${domain}`,
        workspace: 'somebody_else',
        domain,
        canSend: true,
        unchecked: false,
      })
    },
    handOver: (domain: string) => {
      for (const held of api.state.domains) {
        if (held.domain === domain) held.workspace = api.state.keys[KEY]!
      }
    },
    provable: (_domain: string): void => undefined,
    holds: (name: string) => api.state.domains.some(({ domain }) => domain === name),
    lose: line.lose,
    routes: () => api.state.routes.length,
  }
}

const throughOpenEmail = (store: DashboardStore) => {
  const api = fakeOpenEmail(KEY, Date.now)
  const line = losingAnswers(api.fetcher)
  const env = { ...ENV, OPENEMAIL_API_KEY: KEY, OPENEMAIL_API_URL: 'https://openemail.test' }
  const link = dashboardOpenEmail(
    env,
    store,
    {
      now: Date.now,
      secret: (prefix) => `${prefix}${'s'.repeat(32)}`,
      hash: dashboardHash,
      lookup: async () => [],
      wait: async () => undefined,
    },
    { fetcher: line.fetcher },
  )
  return {
    ports: openEmailPortsOf(link!, env, store, dashboardPorts().downloadFile),
    hold: (domain: string) => {
      api.publish(domain, 'ownership')
      api.publish(domain, 'send')
      api.state.domains.push({ domain, sendVerified: true, sendHold: null, sendOnly: false })
    },
    holdElsewhere: (domain: string) => {
      api.publish(domain, 'ownership')
      api.publish(domain, 'send')
      api.state.taken.push(domain)
    },
    handOver: (domain: string) => {
      api.state.taken = api.state.taken.filter((taken) => taken !== domain)
      api.state.domains.push({ domain, sendVerified: true, sendHold: null, sendOnly: false })
    },
    provable: (domain: string) => api.publish(domain, 'ownership'),
    holds: (name: string) => api.state.domains.some(({ domain }) => domain === name),
    lose: line.lose,
    routes: () => api.state.identities.length,
  }
}

const throughCloudflare = (store: DashboardStore) => {
  const api = fakeCloudflareEmail(TOKEN, Date.now)
  const line = losingAnswers(api.fetcher, '/sending/subdomains')
  const env = { ...ENV, CLOUDFLARE_EMAIL_TOKEN: TOKEN, CLOUDFLARE_EMAIL_API_URL: 'https://cloudflare.test' }
  const link = dashboardCloudflareEmail(
    env,
    store,
    { now: Date.now, hash: dashboardHash, lookup: async () => [], wait: async () => undefined },
    { fetcher: line.fetcher },
  )
  return {
    api,
    ports: cloudflareEmailPortsOf(link!, env, store, dashboardPorts().downloadFile),
    lose: line.lose,
  }
}

const ACCESS_KEY = {
  region: 'eu-west-1',
  accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
  secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
}

const throughAmazonSes = (store: DashboardStore, region: string = ACCESS_KEY.region) => {
  const api = fakeAmazonSes({ ...ACCESS_KEY, region }, Date.now)
  const env = {
    ...ENV,
    AWS_SES_REGION: region,
    AWS_SES_ACCESS_KEY_ID: ACCESS_KEY.accessKeyId,
    AWS_SES_SECRET_ACCESS_KEY: ACCESS_KEY.secretAccessKey,
  }
  const link = dashboardAmazonSes(
    env,
    store,
    { now: Date.now, hash: dashboardHash, lookup: async () => [], wait: async () => undefined },
    { fetcher: api.fetcher },
  )
  return { api, ports: amazonSesPortsOf(link!, env, store, dashboardPorts().downloadFile) }
}

const SERVICES = { platform: throughPlatform, openEmail: throughOpenEmail }

const CASES = Object.keys(STORES).flatMap((kind) =>
  Object.entries(SERVICES).map(([service, through]) => ({ kind, service, through })),
)

const person = (userId: string, workspaceId: string): DashboardActor => ({
  kind: 'session',
  workspaceId,
  userId,
  keyId: null,
  name: 'Ada',
  email: `${userId}@example.com`,
  image: null,
  role: 'admin',
  scopes: [],
  domainId: null,
  mode: 'live',
})

const program = (workspaceId: string): DashboardActor => ({
  ...person('', workspaceId),
  kind: 'key',
  userId: null,
  keyId: 'key_1',
  role: null,
})

const ownedBy = async (store: DashboardStore, ports: DashboardPorts): Promise<void> => {
  await serverOwnerNamed(store, ports, OWNER)
  const now = Date.now()
  const { rows } = await store.list('workspaces', { workspaceId: 'ws_demo', limit: 1, offset: 0 })
  for (const [workspaceId, userId] of Object.entries(OWNERS)) {
    await store.put('workspaces', { ...rows[0]!, id: workspaceId, workspaceId })
    await store.put('members', {
      id: `mem_${workspaceId}`,
      workspaceId,
      createdAt: now,
      updatedAt: now,
      userId,
      name: userId,
      email: `${userId}@example.com`,
      role: 'owner',
      status: 'active',
      invitedBy: '',
      invitedAt: null,
      lastActiveAt: now,
      twoFactor: false,
      notices: { usage: true, billing: true },
    })
  }
}

const rowUnlinked = async (
  store: DashboardStore,
  workspaceId: string,
  name: string,
): Promise<DashboardDomainRow> => {
  const now = Date.now()
  return store.put('domains', {
    id: 'dom_unlinked',
    workspaceId,
    createdAt: now,
    updatedAt: now,
    name,
    status: 'pending',
    region: 'us-east-1',
    openTracking: true,
    clickTracking: false,
    platformDomainId: null,
    platformRouteId: null,
    records: [],
    events: [],
  })
}

describe.each(CASES)('a domain the sending account already holds ($service, $kind)', (given) => {
  let store: DashboardStore
  let service: ReturnType<typeof throughPlatform>
  let ports: DashboardPorts

  const as = (actor: DashboardActor): DashboardContext => ({ actor, store, ports })

  beforeEach(async () => {
    store = STORES[given.kind]!()
    service = given.through(store)
    ports = { ...dashboardPorts(), ...service.ports, selfHosted: true, signUps: 'closed' }
    await ownedBy(store, ports)
    service.hold(HELD)
  })

  afterEach(() => {
    setSystemTime()
  })

  test('is not handed to somebody else on the server, who would send as it and read its mail', async () => {
    for (const actor of [person(GUEST, GUESTS_SPACE), program(GUESTS_SPACE)]) {
      await expect(createDomain(as(actor), input(HELD))).rejects.toMatchObject(REFUSED)
    }
    expect(await store.findMany('domains', 'name', HELD)).toHaveLength(0)
    expect(service.routes()).toBe(0)
  })

  test('is not handed over by a check of a row that was never linked', async () => {
    const row = await unlinked(GUESTS_SPACE)
    const asked = verifyDomain(as(person(GUEST, GUESTS_SPACE)), { id: row.id })
    await expect(asked).rejects.toMatchObject(REFUSED)
    expect((await store.get('domains', GUESTS_SPACE, row.id))?.status).toBe('pending')
  })

  test('is added by the owner of the server, in any workspace they are in', async () => {
    const made = await createDomain(as(person(OWNER, GUESTS_SPACE)), input(HELD))
    expect(made).toMatchObject({ name: HELD, status: 'verified' })
  })

  test('is added by a program in a workspace the owner of the server owns', async () => {
    const made = await createDomain(as(program(OWNERS_SPACE)), input(HELD))
    expect(made).toMatchObject({ name: HELD, status: 'verified' })
  })

  test('goes to one workspace at most when two add it at the same moment', async () => {
    service.provable(FREE)
    const adds = [
      createDomain(as(person(GUEST, GUESTS_SPACE)), input(FREE)),
      createDomain(as(person(OTHER, OTHERS_SPACE)), input(FREE)),
      createDomain(as(program(GUESTS_SPACE)), input(FREE)),
    ]
    const answers = await Promise.allSettled(adds)
    const refusals = answers.flatMap((answer) => (answer.status === 'rejected' ? [answer.reason.code] : []))
    expect(refusals.length).toBeGreaterThanOrEqual(2)
    expect(refusals.every((code) => ['domain_refused', 'domain_taken'].includes(code))).toBe(true)
    expect(await store.findMany('domains', 'name', FREE)).toHaveLength(adds.length - refusals.length)
    const held = await store.findMany('domains', 'name', FREE)
    if (held.length === 0) await createDomain(as(person(OTHER, OTHERS_SPACE)), input(FREE))
    const [mine] = await store.findMany('domains', 'name', FREE)
    const late = mine?.workspaceId === OTHERS_SPACE ? person(GUEST, GUESTS_SPACE) : person(OTHER, OTHERS_SPACE)
    await expect(createDomain(as(late), input(FREE))).rejects.toMatchObject({ code: 'domain_refused' })
    expect(await store.findMany('domains', 'name', FREE)).toEqual([mine!])
  })

  test('is refused to whoever adds it while another workspace is adding it, whichever began first', async () => {
    const theirs = await unlinked(OTHERS_SPACE, FREE)
    for (const createdAt of [theirs.createdAt - 1_000, theirs.createdAt + 1_000]) {
      const row = { ...theirs, id: `dom_${createdAt}`, workspaceId: GUESTS_SPACE, createdAt }
      await expect(ports.domains!.add(row, GUEST)).rejects.toMatchObject({ code: 'domain_refused' })
    }
    expect(service.routes()).toBe(0)
  })

  test('leaves nothing behind when it is refused or the service is away, and takes the name again', async () => {
    service.holdElsewhere(ELSEWHERE)
    await expect(createDomain(as(person(OWNER, OWNERS_SPACE)), input(ELSEWHERE))).rejects.toMatchObject({ code: 'domain_refused' })
    expect(await store.findMany('domains', 'name', ELSEWHERE)).toHaveLength(0)
    service.handOver(ELSEWHERE)
    expect(await createDomain(as(person(OWNER, OWNERS_SPACE)), input(ELSEWHERE))).toMatchObject({ name: ELSEWHERE })
  })

  test('leaves every other domain to whoever adds it', async () => {
    const made = await createDomain(as(person(GUEST, GUESTS_SPACE)), input(FREE))
    expect(made).toMatchObject({ name: FREE, status: 'pending' })
    const again = await verifyDomain(as(person(GUEST, GUESTS_SPACE)), { id: made.id })
    expect(again.status).toBe('pending')
  })

  test('is finished by the workspace whose answer was lost, and by nobody else', async () => {
    service.provable(FREE)
    service.lose(true)
    const guest = as(person(GUEST, GUESTS_SPACE))
    await expect(createDomain(guest, input(FREE))).rejects.toMatchObject(UNREACHABLE)
    service.lose(false)

    const stranger = as(person(OTHER, OTHERS_SPACE))
    await expect(createDomain(stranger, input(FREE))).rejects.toMatchObject(REFUSED)
    await expect(createDomain(stranger, input(FREE))).rejects.toMatchObject(REFUSED)
    expect(await store.findMany('domains', 'name', FREE)).toHaveLength(0)
    expect(await createDomain(guest, input(FREE))).toMatchObject({ name: FREE, status: 'pending' })
  })

  test('is finished by a check of the row whose answer was lost', async () => {
    service.provable(FREE)
    const row = await unlinked(GUESTS_SPACE, FREE)
    service.lose(true)
    const guest = as(person(GUEST, GUESTS_SPACE))
    await expect(verifyDomain(guest, { id: row.id })).rejects.toMatchObject(UNREACHABLE)
    service.lose(false)
    expect(await verifyDomain(guest, { id: row.id })).toMatchObject({ name: FREE })
    expect((await store.get('domains', GUESTS_SPACE, row.id))?.platformDomainId).toBeTruthy()
  })

  test('is held for that workspace for a day', async () => {
    service.provable(FREE)
    service.lose(true)
    const guest = as(person(GUEST, GUESTS_SPACE))
    await expect(createDomain(guest, input(FREE))).rejects.toMatchObject(UNREACHABLE)
    service.lose(false)
    setSystemTime(new Date(Date.now() + DAY_MS))
    await expect(createDomain(guest, input(FREE))).rejects.toMatchObject(REFUSED)
  })

  test('is not kept for whoever was refused it before the account had it', async () => {
    service.holdElsewhere(ELSEWHERE)
    const guest = as(person(GUEST, GUESTS_SPACE))
    await expect(createDomain(guest, input(ELSEWHERE))).rejects.toMatchObject({
      code: 'domain_refused',
    })
    service.handOver(ELSEWHERE)
    await expect(createDomain(guest, input(ELSEWHERE))).rejects.toMatchObject(REFUSED)
  })

  test('is not kept for whoever had it here and gave it up', async () => {
    const guest = as(person(GUEST, GUESTS_SPACE))
    const made = await createDomain(guest, input(FREE))
    await removeDomain(guest, { id: made.id })
    service.hold(FREE)
    await expect(createDomain(guest, input(FREE))).rejects.toMatchObject(REFUSED)
  })

  const input = (name: string) => domainCreateInput.parse({ name })

  const unlinked = (workspaceId: string, name = HELD) => rowUnlinked(store, workspaceId, name)
})

describe.each(Object.keys(STORES))('a domain of the AWS account a server sends with (%s)', (kind) => {
  const world = async () => {
    const store = STORES[kind]!()
    const { api, ports: through } = throughAmazonSes(store)
    const ports: DashboardPorts = { ...dashboardPorts(), ...through, selfHosted: true, signUps: 'closed' }
    await ownedBy(store, ports)
    const adds = (actor: DashboardActor, name = HELD) =>
      createDomain({ actor, store, ports }, domainCreateInput.parse({ name }))
    const holds = (name: string, verified = true) => {
      api.state.identities[name] = {
        name,
        verified,
        signing: verified,
        origin: 'AWS_SES',
        dkim: verified ? 'SUCCESS' : 'PENDING',
        tokens: ['one', 'two', 'three'],
        zone: 'dkim.amazonses.com',
        mailFrom: '',
        mailFromStatus: '',
        forwarding: true,
        tags: {},
      }
    }
    return { adds, api, holds, ports, store }
  }

  test('is nobody else\'s to add, and neither is a name under it, which Amazon lets send at once', async () => {
    const { adds, api, holds, ports, store } = await world()
    holds(HELD)
    for (const actor of [person(GUEST, GUESTS_SPACE), program(GUESTS_SPACE)]) {
      for (const name of [HELD, `mail.${HELD}`, `a.b.${HELD}`]) {
        await expect(adds(actor, name)).rejects.toMatchObject(REFUSED)
        expect(await store.findMany('domains', 'name', name)).toHaveLength(0)
      }
    }
    const row = await rowUnlinked(store, GUESTS_SPACE, `mail.${HELD}`)
    const actor = person(GUEST, GUESTS_SPACE)
    await expect(verifyDomain({ actor, store, ports }, { id: row.id })).rejects.toMatchObject(REFUSED)
    expect(Object.keys(api.state.identities)).toEqual([HELD])
  })

  test('is taken by the owner of the server, in any workspace, and by a program of theirs', async () => {
    for (const actor of [person(OWNER, GUESTS_SPACE), program(OWNERS_SPACE)]) {
      const { adds, holds } = await world()
      holds(HELD)
      expect((await adds(actor)).name).toBe(HELD)
      expect((await adds(actor, `mail.${HELD}`)).name).toBe(`mail.${HELD}`)
    }
  })

  test('is not given to whoever asked for the name before and got no answer', async () => {
    const { adds, api, holds, store } = await world()
    const guest = person(GUEST, GUESTS_SPACE)
    api.fail('CreateEmailIdentity', { times: 20, status: 503, code: 'ServiceUnavailable', message: '' })
    await expect(adds(guest, FREE)).rejects.toMatchObject(UNREACHABLE)
    api.state.faults = []
    holds(FREE)
    await expect(adds(guest, FREE)).rejects.toMatchObject(REFUSED)
    expect(await store.findMany('domains', 'name', FREE)).toHaveLength(0)
    expect(await adds(person(OWNER, OWNERS_SPACE), FREE)).toMatchObject({ status: 'verified' })
  })

  test.each(['PutEmailIdentityMailFromAttributes', 'CreateReceiptRule', 'CreateTenantResourceAssociation', 'GetTenant'])('leaves nothing at Amazon when %s failed, and is added by the next try', async (operation) => {
    const { adds, api, store } = await world()
    const guest = person(GUEST, GUESTS_SPACE)
    await adds(guest, 'first.test')
    api.fail(operation, { times: 20, status: 503, code: 'ServiceUnavailable', message: '' })
    await expect(adds(guest, FREE)).rejects.toMatchObject(UNREACHABLE)
    api.state.faults = []
    expect(await store.findMany('domains', 'name', FREE)).toHaveLength(0)
    expect(Object.keys(api.state.identities)).toEqual(['first.test'])
    expect(Object.values(api.state.ruleSets).flatMap((set) => set.rules).map(({ recipients }) => recipients)).toEqual([['first.test']])
    expect(Object.values(api.state.tenants).flatMap(({ resources }) => resources).filter((each) => each.endsWith(FREE))).toEqual([])
    expect(await adds(guest, FREE)).toMatchObject({ name: FREE, status: 'pending' })
  })

  test('holds up nobody while it only waits for its records, and does once they are found', async () => {
    const { adds, api, store } = await world()
    const made = await adds(person(GUEST, GUESTS_SPACE), FREE)
    const theirs = program(GUESTS_SPACE)
    expect(await adds(theirs, `mail.${FREE}`)).toMatchObject({ status: 'pending' })
    api.verify(FREE)
    await expect(adds(theirs, `news.${FREE}`)).rejects.toMatchObject(REFUSED)
    expect(await store.findMany('domains', 'name', `news.${FREE}`)).toHaveLength(0)
    expect((await store.get('domains', GUESTS_SPACE, made.id))!.platformRouteId).toBe('made')
  })

  for (const way of ['a check', 'a look']) {
    test(`goes from whoever added its name first once the owner made it anew at Amazon, by ${way}`, async () => {
      const { adds, api, holds, ports, store } = await world()
      const guest = person(GUEST, GUESTS_SPACE)
      const made = await adds(guest, FREE)
      expect(made).toMatchObject({ name: FREE, status: 'pending' })
      const rowOf = async () => (await store.get('domains', GUESTS_SPACE, made.id))!
      expect((await rowOf()).platformRouteId).toBe('made')
      const rules = () => Object.values(api.state.ruleSets).flatMap((set) => set.rules)
      const ties = () => Object.values(api.state.tenants).flatMap((tenant) => tenant.resources.filter((each) => each.includes(':identity/')))
      expect([rules().length, ties().length]).toEqual([1, 1])

      holds(FREE)
      const theirs = structuredClone(api.state.identities[FREE])
      const context = { actor: guest, store, ports }
      if (way === 'a check') await verifyDomain(context, { id: made.id })
      else await domainLooked({ store, ports }, await rowOf())
      const row = await rowOf()
      expect(row).toMatchObject({ status: 'pending', platformDomainId: null, platformRouteId: null, records: [] })
      expect(row.events.at(-1)!.detail).toContain('only the owner of the server can add it here')
      expect(api.state.identities[FREE]).toEqual(theirs)
      expect([rules().length, ties().length]).toEqual([0, 0])

      await expect(verifyDomain(context, { id: made.id })).rejects.toMatchObject(REFUSED)
      const owner = person(OWNER, GUESTS_SPACE)
      expect(await verifyDomain({ actor: owner, store, ports }, { id: made.id })).toMatchObject({ status: 'verified' })
      expect((await rowOf()).platformRouteId).toBe('given')
      expect(await verifyDomain(context, { id: made.id })).toMatchObject({ status: 'verified' })
      expect(await domainLooked({ store, ports }, await rowOf())).toMatchObject({ status: 'verified' })
    })
  }

  test('stays with the owner of the server when they make it anew at Amazon themselves', async () => {
    const { adds, holds, ports, store } = await world()
    const made = await adds(person(OWNER, OWNERS_SPACE), FREE)
    holds(FREE)
    const row = (await store.get('domains', OWNERS_SPACE, made.id))!
    expect(await domainLooked({ store, ports }, row)).toMatchObject({ status: 'verified', platformRouteId: 'given' })
  })

  test('is refused with no question to Amazon when its name has more parts than any domain has', async () => {
    const { adds, api } = await world()
    const before = api.state.calls.length
    const deep = `${'a.'.repeat(40)}${FREE}`
    await expect(adds(person(GUEST, GUESTS_SPACE), deep)).rejects.toMatchObject({
      code: 'domain_refused',
      message: expect.stringContaining('A domain of more than 10 parts cannot be added here.'),
    })
    expect(api.state.calls.length).toBe(before)
  })

  test('waits its turn behind the others of the same workspace, and not for ever', async () => {
    const { api, ports, store } = await world()
    const row = await rowUnlinked(store, GUESTS_SPACE, FREE)
    const adding = Array.from({ length: 16 }, (_, place) =>
      ports.domains!.add({ ...row, id: `dom_${place}`, name: `guest${place}.test` }, GUEST),
    )
    const theirs = { ...row, id: 'dom_theirs', name: 'theirs.test', workspaceId: OTHERS_SPACE }
    const answers = await Promise.allSettled([...adding, ports.domains!.add(theirs, OTHER)])
    const refusals = answers.flatMap((answer) => (answer.status === 'rejected' ? [answer.reason.code] : []))
    expect(refusals).toEqual(Array.from({ length: 5 }, () => 'platform_unreachable'))
    expect(answers.at(-1)).toMatchObject({ status: 'fulfilled', value: { status: 'pending' } })
    expect(Object.keys(api.state.identities)).toHaveLength(12)
  })

  test('is anybody\'s to add while the account does not know it, and proves itself with its records', async () => {
    const { adds, api, ports, store } = await world()
    const actor = person(GUEST, GUESTS_SPACE)
    const made = await adds(actor, FREE)
    expect(made).toMatchObject({ name: FREE, status: 'pending' })
    await expect(adds(person(OTHER, OTHERS_SPACE), FREE)).rejects.toMatchObject({ code: 'domain_refused' })
    api.verify(FREE)
    expect(await verifyDomain({ actor, store, ports }, { id: made.id })).toMatchObject({ status: 'verified' })
    await expect(adds(person(OTHER, OTHERS_SPACE), `mail.${FREE}`)).rejects.toMatchObject(REFUSED)
  })
})

describe.each(Object.keys(STORES))('a domain of the Cloudflare account a server sends with (%s)', (kind) => {
  const world = async () => {
    const store = STORES[kind]!()
    const { api, ports: through, lose } = throughCloudflare(store)
    const ports: DashboardPorts = { ...dashboardPorts(), ...through, selfHosted: true, signUps: 'closed' }
    await ownedBy(store, ports)
    api.zone(HELD)
    const adds = (actor: DashboardActor, name = HELD) =>
      createDomain({ actor, store, ports }, domainCreateInput.parse({ name }))
    return { api, adds, lose, ports, store }
  }

  test('is nobody else\'s to add, since Cloudflare writes its records and asks for no proof', async () => {
    const { api, adds, ports, store } = await world()
    for (const actor of [person(GUEST, GUESTS_SPACE), program(GUESTS_SPACE)]) {
      for (const name of [HELD, `mail.${HELD}`, ELSEWHERE, `${'a.'.repeat(50)}test`]) {
        await expect(adds(actor, name)).rejects.toMatchObject(OWNERS_ONLY)
        expect(await store.findMany('domains', 'name', name)).toHaveLength(0)
      }
    }
    const row = await rowUnlinked(store, GUESTS_SPACE, HELD)
    const actor = person(GUEST, GUESTS_SPACE)
    await expect(verifyDomain({ actor, store, ports }, { id: row.id })).rejects.toMatchObject(OWNERS_ONLY)
    expect(await ports.dns!.zone(row)).toMatchObject({ zone: 'none', zoneName: null, account: null })
    expect(api.state.senders).toHaveLength(0)
    expect(api.state.asked).toHaveLength(0)
  })

  test('is looked for among the last ten parts of a name and no further', async () => {
    const { api, adds } = await world()
    const owner = person(OWNER, OWNERS_SPACE)
    expect(await adds(owner, `a.b.${HELD}`)).toMatchObject({ status: 'verified' })
    const before = api.state.asked.length
    await expect(adds(owner, `${'a.'.repeat(50)}${ELSEWHERE}`)).rejects.toMatchObject({ code: 'domain_refused' })
    expect(api.state.asked.length - before).toBe(9)
  })

  test('is taken by the owner of the server, in any workspace, and by a program of theirs', async () => {
    for (const actor of [person(OWNER, GUESTS_SPACE), program(OWNERS_SPACE)]) {
      const { adds } = await world()
      expect(await adds(actor)).toMatchObject({ name: HELD, status: 'verified' })
    }
  })

  test('goes to one workspace when the owner adds it to two at the same moment', async () => {
    const { api, adds, store } = await world()
    const answers = await Promise.allSettled([
      adds(person(OWNER, OWNERS_SPACE)),
      adds(person(OWNER, GUESTS_SPACE)),
    ])
    const refusals = answers.flatMap((answer) => (answer.status === 'rejected' ? [answer.reason.code] : []))
    expect(refusals.length).toBeGreaterThanOrEqual(1)
    expect(refusals.every((code) => ['domain_refused', 'domain_taken'].includes(code))).toBe(true)
    const kept = await store.findMany('domains', 'name', HELD)
    expect(kept).toHaveLength(answers.length - refusals.length)
    if (kept.length === 0) await adds(person(OWNER, OWNERS_SPACE))
    await expect(adds(person(OWNER, kept[0]?.workspaceId === GUESTS_SPACE ? OWNERS_SPACE : GUESTS_SPACE))).rejects.toMatchObject({
      code: 'domain_refused',
    })
    expect(await store.findMany('domains', 'name', HELD)).toHaveLength(1)
    expect(api.state.senders).toHaveLength(1)
  })

  test('is refused until its zone is in the account, and leaves nothing behind before', async () => {
    const { api, adds, store } = await world()
    for (const actor of [person(OWNER, OWNERS_SPACE), person(GUEST, GUESTS_SPACE)]) {
      await expect(adds(actor, ELSEWHERE)).rejects.toMatchObject({ code: 'domain_refused' })
    }
    expect(await store.findMany('domains', 'name', ELSEWHERE)).toHaveLength(0)
    api.zone(ELSEWHERE)
    await expect(adds(person(GUEST, GUESTS_SPACE), ELSEWHERE)).rejects.toMatchObject(OWNERS_ONLY)
    expect(await adds(person(OWNER, OWNERS_SPACE), ELSEWHERE)).toMatchObject({ name: ELSEWHERE, status: 'verified' })
  })

  test('is taken at once when only the answer was lost, with what Cloudflare had made', async () => {
    const { api, adds, lose, store } = await world()
    lose(true)
    await expect(adds(person(GUEST, GUESTS_SPACE))).rejects.toMatchObject(OWNERS_ONLY)
    expect(await adds(person(OWNER, OWNERS_SPACE))).toMatchObject({ name: HELD, status: 'verified' })
    lose(false)
    expect(await store.findMany('domains', 'name', HELD)).toHaveLength(1)
    expect(api.state.senders).toHaveLength(1)
  })
})

describe.each(Object.keys(STORES))('a domain added before the server changed how it sends (%s)', (kind) => {
  const guest = person(GUEST, GUESTS_SPACE)
  const world = async () => {
    const store = STORES[kind]!()
    const portsOf = (through: Partial<DashboardPorts>): DashboardPorts => ({
      ...dashboardPorts(),
      ...through,
      selfHosted: true,
      signUps: 'closed',
    })
    await ownedBy(store, portsOf({}))
    const adds = (ports: DashboardPorts, actor: DashboardActor = guest) =>
      createDomain({ actor, store, ports }, domainCreateInput.parse({ name: HELD }))
    const checks = (ports: DashboardPorts, id: string, actor: DashboardActor = guest) =>
      verifyDomain({ actor, store, ports }, { id })
    return { adds, checks, portsOf, store }
  }
  const later = () => setSystemTime(Date.now() + 2 * 60_000)

  afterEach(() => {
    setSystemTime()
  })

  const heldAt = ({ state }: ReturnType<typeof throughAmazonSes>['api']) => {
    state.identities[HELD] = {
      name: HELD,
      verified: true,
      signing: true,
      origin: 'AWS_SES',
      dkim: 'SUCCESS',
      tokens: ['one', 'two', 'three'],
      zone: 'dkim.amazonses.com',
      mailFrom: '',
      mailFromStatus: '',
      forwarding: true,
      tags: {},
    }
  }

  test('is not handed to whoever added it by a check at Cloudflare, only to the owner of the server', async () => {
    const { adds, checks, portsOf, store } = await world()
    const made = await adds(portsOf(throughAmazonSes(store).ports))
    expect(made.status).toBe('pending')
    later()
    const { api, ports: through } = throughCloudflare(store)
    api.zone(HELD)
    const ports = portsOf(through)
    await expect(checks(ports, made.id)).rejects.toMatchObject(OWNERS_ONLY)
    expect(api.state.senders).toHaveLength(0)
    expect(await store.get('domains', GUESTS_SPACE, made.id)).toMatchObject({ status: 'pending' })
    expect(await checks(ports, made.id, person(OWNER, GUESTS_SPACE))).toMatchObject({ status: 'verified' })
    expect((await store.get('domains', GUESTS_SPACE, made.id))!.platformDomainId).toContain('cloudflare:')
    expect(await checks(ports, made.id)).toMatchObject({ status: 'verified' })
  })

  test('is forgotten here when it goes, and nothing of the same name is removed at the service in use now', async () => {
    const owner = person(OWNER, OWNERS_SPACE)
    for (const before of ['cloudflare', 'amazon', 'openemail', 'platform']) {
      for (const now of ['openemail', 'platform']) {
        if (before === now) continue
        const { adds, portsOf, store } = await world()
        const earlier = () => {
          if (before === 'openemail') return throughOpenEmail(store)
          if (before === 'platform') return throughPlatform(store)
          return before === 'amazon' ? throughAmazonSes(store) : throughCloudflare(store)
        }
        const from = earlier()
        if ('hold' in from) from.hold(HELD)
        else if (before === 'cloudflare') (from as ReturnType<typeof throughCloudflare>).api.zone(HELD)
        const made = await adds(portsOf(from.ports), owner)
        later()
        const next = now === 'openemail' ? throughOpenEmail(store) : throughPlatform(store)
        next.hold(HELD)
        const ports = portsOf(next.ports)
        await removeDomain({ actor: owner, store, ports }, { id: made.id })
        expect(await store.get('domains', OWNERS_SPACE, made.id)).toBeNull()
        expect(next.holds(HELD)).toBe(true)
        setSystemTime()
      }
    }
  })

  test('is not handed to whoever added it by a check at Amazon, in another service or another Region', async () => {
    for (const before of ['platform', 'region']) {
      const { adds, checks, portsOf, store } = await world()
      const earlier = before === 'platform' ? throughPlatform(store).ports : throughAmazonSes(store, 'eu-central-1').ports
      const made = await adds(portsOf(earlier))
      expect(made.status).toBe('pending')
      later()
      const { api, ports: through } = throughAmazonSes(store)
      heldAt(api)
      const ports = portsOf(through)
      await expect(checks(ports, made.id)).rejects.toMatchObject(REFUSED)
      expect(await store.get('domains', GUESTS_SPACE, made.id)).toMatchObject({ status: 'pending' })
      expect(await checks(ports, made.id, person(OWNER, GUESTS_SPACE))).toMatchObject({ status: 'verified' })
    }
  })

  test('is not told to receive at Cloudflare before a check has set it up there, and hears why', async () => {
    const { adds, checks, portsOf, store } = await world()
    const owner = person(OWNER, GUESTS_SPACE)
    const made = await adds(portsOf(throughAmazonSes(store).ports))
    later()
    const { api, ports: through } = throughCloudflare(store)
    api.zone(HELD)
    const context = { actor: owner, store, ports: portsOf(through) }
    const publishes = () => publishDomain(context, { id: made.id, replace: false })
    await expect(publishes()).rejects.toMatchObject({
      code: 'dns_refused',
      message: expect.stringContaining('This domain is not set up for sending at Cloudflare yet. Verify the domain first.'),
    })
    expect(api.state.senders).toHaveLength(0)
    await checks(context.ports, made.id, owner)
    expect(await publishes()).toMatchObject({ outcome: 'published', failures: [], conflicts: [] })
  })

  test('is not kept for somebody at one service because the answer of another was lost', async () => {
    const { adds, portsOf, store } = await world()
    const earlier = throughOpenEmail(store)
    earlier.lose(true)
    await expect(adds(portsOf(earlier.ports))).rejects.toMatchObject(UNREACHABLE)
    later()
    const { hold, ports: through, routes } = throughPlatform(store)
    hold(HELD)
    await expect(adds(portsOf(through))).rejects.toMatchObject(REFUSED)
    expect(routes()).toBe(0)
  })
})
