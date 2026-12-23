import { afterEach, beforeEach, describe, expect, setSystemTime, test } from 'bun:test'
import { openEmailPortsOf } from '#api/lib/dashboard/open-email-ports'
import { dashboardOpenEmail } from '#api/lib/dashboard/open-email'
import {
  createDomain,
  domainCreateInput,
  removeDomain,
  verifyDomain,
} from '#api/lib/dashboard/domains'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardHash, dashboardPorts, platformPortsOf } from '#api/lib/dashboard/ports'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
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

const losingAnswers = (fetcher: DashboardPlatformFetch) => {
  let losing = false
  const lossy = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const adds = request.method === 'POST' && new URL(request.url).pathname.endsWith('/domains')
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
    lose: line.lose,
    routes: () => api.state.identities.length,
  }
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

describe.each(CASES)('a domain the sending account already holds ($service, $kind)', (given) => {
  let store: DashboardStore
  let service: ReturnType<typeof throughPlatform>
  let ports: DashboardPorts

  const as = (actor: DashboardActor): DashboardContext => ({ actor, store, ports })

  beforeEach(async () => {
    store = STORES[given.kind]!()
    service = given.through(store)
    ports = { ...dashboardPorts(), ...service.ports, selfHosted: true, signUps: 'closed' }
    await serverOwnerNamed(store, ports, OWNER)
    const now = Date.now()
    for (const [workspaceId, userId] of Object.entries(OWNERS)) {
      const [workspace] = (
        await store.list('workspaces', { workspaceId: 'ws_demo', limit: 1, offset: 0 })
      ).rows
      await store.put('workspaces', { ...workspace!, id: workspaceId, workspaceId })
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

  const unlinked = async (workspaceId: string, name = HELD): Promise<DashboardDomainRow> => {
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
})
