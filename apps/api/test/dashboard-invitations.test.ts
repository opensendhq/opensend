import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_DAY_MS, DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { fillPath } from '#api/constants/paths'
import { accountDecline, accountInspect, accountJoin } from '#api/lib/dashboard/account-invitations'
import { createDashboardAuth } from '#api/lib/dashboard/auth'
import {
  enterWorkspaces,
  invitationsOf,
  joinInvitation,
  membershipsOf,
  openedWorkspace,
  ownerOf,
} from '#api/lib/dashboard/membership'
import { membersInvite, membersRemove, membersUpdate } from '#api/lib/dashboard/members'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { serverOwnerNamed } from '#api/lib/dashboard/server'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { sqliteD1 } from '#api/testing/sqlite-d1'
import type {
  DashboardContext,
  DashboardEnv,
  DashboardPlan,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardAssignableRole } from '#api/types/types/dashboard-sets'

const APP = 'http://localhost:1111'
const API = 'http://localhost:2222'
const SECRET = 'a-secret-that-is-long-enough-for-tests-0123456789'
const START = Date.UTC(2026, 11, 23, 9)

const ADA: DashboardSessionUser = { id: 'usr_ada', name: 'Ada Lovelace', email: 'ada@example.com', image: null }
const GRACE: DashboardSessionUser = { id: 'usr_grace', name: 'Grace Hopper', email: 'grace@example.com', image: null }
const LINUS: DashboardSessionUser = { id: 'usr_linus', name: 'Linus', email: 'linus@example.com', image: null }
const EVE: DashboardSessionUser = { id: 'usr_eve', name: 'Eve', email: 'eve@example.com', image: null }

const seatsFor = (members: number): DashboardPlan => ({
  id: 'agreed',
  name: 'Enterprise',
  limits: { ...DASHBOARD_PLANS.pro.limits, members },
})

const STORES: Record<string, () => DashboardStore> = {
  memory: () => memoryDashboardStore(),
  d1: () => d1DashboardStore(sqliteD1()),
}

beforeEach(() => {
  spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  mock.restore()
})

const worldOf = (kind: string) => {
  const store = STORES[kind]!()
  const clock = { now: START }
  const sent: DashboardSystemMail[] = []
  const ports: DashboardPorts = {
    ...dashboardPorts(),
    now: () => clock.now,
    appUrl: APP,
    mail: async (mail) => {
      sent.push(mail)
      return { accepted: true, detail: '' }
    },
  }
  const workspace = async (id: string, name: string, owner: DashboardSessionUser, seats = 10) => {
    await store.put('workspaces', openedWorkspace(ports, owner, { id, name, slug: id, image: null, named: true, plan: seatsFor(seats) }))
    await store.put('members', ownerOf(ports, owner, id, `mem_${id}_owner`))
  }
  const as = (person: DashboardSessionUser, workspaceId: string): DashboardContext => ({
    store,
    ports,
    actor: {
      kind: 'session',
      workspaceId,
      userId: person.id,
      keyId: null,
      name: person.name,
      email: person.email,
      image: null,
      role: 'owner',
      scopes: DASHBOARD_ROLE_SCOPES.owner,
      domainId: null,
      mode: 'live',
      twoFactor: person.twoFactor === true,
    },
  })
  const invite = async (workspaceId: string, by: DashboardSessionUser, email: string, role: DashboardAssignableRole = 'member') =>
    (await runDashboardMethod(membersInvite, as(by, workspaceId), { email, role })).id
  const home = async (person: DashboardSessionUser) => {
    const [first] = await enterWorkspaces(store, ports, person)
    return as(person, first!.workspaceId)
  }
  const rowOf = (workspaceId: string, id: string) => store.get('members', workspaceId, id)
  return { store, ports, clock, sent, workspace, as, invite, home, rowOf }
}

const codeOf = async (asked: Promise<unknown>): Promise<string> => {
  try {
    await asked
    return 'done'
  } catch (cause) {
    return (cause as { code: string }).code
  }
}

describe.each(Object.keys(STORES))('an invitation, on the %s store', (kind) => {
  test('joins nobody by itself: a new person gets a workspace of their own and sees who invited them where', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, 'Linus@Example.com', 'admin')
    expect(world.sent.at(-1)).toMatchObject({ to: 'linus@example.com', subject: 'You were invited to Engines' })
    expect(world.sent.at(-1)?.text).toContain(`${APP}${APP_PATHS.DASHBOARD_INVITATION}`)

    world.clock.now += 1000
    const linus = await world.home(LINUS)
    expect(linus.actor.workspaceId).not.toBe('ws_engines')
    expect((await membershipsOf(world.store, LINUS.id)).map((row) => row.role)).toEqual(['owner'])
    expect(await world.rowOf('ws_engines', id)).toMatchObject({ status: 'invited', userId: null })
    expect(await runDashboardMethod(accountInspect, linus, {})).toEqual({
      object: 'account',
      invitations: [
        {
          id,
          workspace: 'Engines',
          image: null,
          role: 'admin',
          invitedBy: 'Ada Lovelace',
          expiresAt: new Date(START + 7 * DASHBOARD_DAY_MS).toISOString(),
        },
      ],
    })
  })

  test('is joined by the person it was sent to, once, with the role it names', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com', 'viewer')
    expect(world.sent).toMatchObject([{ to: 'linus@example.com', aboutWorkspaceId: 'ws_engines' }])
    world.clock.now += 1000
    const linus = await world.home({ ...LINUS, twoFactor: true })
    const joined = await runDashboardMethod(accountJoin, linus, { id })
    expect(joined).toEqual({ id: 'ws_engines', name: 'Engines', image: null, plan: 'agreed', role: 'viewer', current: false })
    expect(await world.rowOf('ws_engines', id)).toMatchObject({
      status: 'active',
      userId: LINUS.id,
      name: 'Linus',
      role: 'viewer',
      twoFactor: true,
      lastActiveAt: world.clock.now,
    })
    expect((await membershipsOf(world.store, LINUS.id)).map((row) => row.workspaceId)).toEqual([
      'ws_engines',
      linus.actor.workspaceId,
    ])
    expect((await runDashboardMethod(accountInspect, linus, {})).invitations).toEqual([])
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('invitation_gone')
    expect(await codeOf(runDashboardMethod(accountDecline, linus, { id }))).toBe('invitation_gone')
    expect((await world.rowOf('ws_engines', id))?.status).toBe('active')
  })

  test('is nobody else\'s to see, to join or to decline', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com')
    const eve = await world.home(EVE)
    expect((await runDashboardMethod(accountInspect, eve, {})).invitations).toEqual([])
    expect(await codeOf(runDashboardMethod(accountJoin, eve, { id }))).toBe('invitation_gone')
    expect(await codeOf(runDashboardMethod(accountDecline, eve, { id }))).toBe('invitation_gone')
    expect(await world.rowOf('ws_engines', id)).toMatchObject({ status: 'invited', userId: null, email: 'linus@example.com' })
    const row = (await world.rowOf('ws_engines', id))!
    expect((await joinInvitation(world.store, world.clock.now, EVE, row)).refusal).toBe('invitation_gone')
  })

  test('is not answered by an API key, which has no address', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com')
    const { actor, ...rest } = world.as(ADA, 'ws_engines')
    const key: DashboardContext = {
      ...rest,
      actor: { ...actor, kind: 'key', userId: null, keyId: 'key_1', email: 'linus@example.com', role: null },
    }
    expect(await codeOf(runDashboardMethod(accountInspect, key, {}))).toBe('forbidden')
    expect(await codeOf(runDashboardMethod(accountJoin, key, { id }))).toBe('forbidden')
    expect(await codeOf(runDashboardMethod(accountDecline, key, { id }))).toBe('forbidden')
    expect((await world.rowOf('ws_engines', id))?.status).toBe('invited')
  })

  test('stops working after seven days and when it is withdrawn', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com')
    const linus = await world.home(LINUS)
    world.clock.now = START + 7 * DASHBOARD_DAY_MS - 1
    expect((await runDashboardMethod(accountInspect, linus, {})).invitations).toHaveLength(1)
    world.clock.now += 1
    expect((await runDashboardMethod(accountInspect, linus, {})).invitations).toEqual([])
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('invitation_gone')
    expect((await world.rowOf('ws_engines', id))?.status).toBe('invited')
    world.clock.now = START
    await world.store.remove('members', 'ws_engines', id)
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('invitation_gone')
  })

  test('to a workspace the person already works in is not shown', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    await world.invite('ws_engines', ADA, 'ada@example.org')
    const moved = { ...ADA, email: 'ada@example.org' }
    expect(await invitationsOf(world.store, world.clock.now, moved)).toEqual([])
    expect(await invitationsOf(world.store, world.clock.now, { ...EVE, email: 'ada@example.org' })).toHaveLength(1)
  })

  test('that is declined leaves the team and frees the seat, tells nobody, and can be sent again', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA, 2)
    await world.workspace('ws_harbor', 'Harbor', GRACE)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com')
    const other = await world.invite('ws_harbor', GRACE, 'linus@example.com')
    expect(await codeOf(world.invite('ws_engines', ADA, 'eve@example.com'))).toBe('member_limit')
    const linus = await world.home(LINUS)
    const mails = world.sent.length
    const left = await runDashboardMethod(accountDecline, linus, { id })
    expect(left.invitations.map((entry) => [entry.id, entry.workspace])).toEqual([[other, 'Harbor']])
    expect(await world.rowOf('ws_engines', id)).toBeNull()
    expect(world.sent).toHaveLength(mails)
    expect(await codeOf(world.invite('ws_engines', ADA, 'linus@example.com'))).toBe('done')
  })

  test('waits while every seat is taken, and joins once there is room', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA, 2)
    const id = await world.invite('ws_engines', ADA, 'linus@example.com')
    const linus = await world.home(LINUS)
    const plan = async (seats: number) =>
      world.store.adjust('workspaces', 'ws_engines', 'ws_engines', { at: world.clock.now, set: { plan: { ...seatsFor(seats), renewsAt: START + 30 * DASHBOARD_DAY_MS } } })
    await plan(1)
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('invitation_full')
    expect((await runDashboardMethod(accountInspect, linus, {})).invitations).toHaveLength(1)
    await plan(2)
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('done')
  })

  test('two people who take the last seat in the same moment never fill more seats than there are', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA, 3)
    const first = await world.invite('ws_engines', ADA, 'linus@example.com')
    const second = await world.invite('ws_engines', ADA, 'grace@example.com')
    await world.store.adjust('workspaces', 'ws_engines', 'ws_engines', {
      at: world.clock.now,
      set: { plan: { ...seatsFor(2), renewsAt: START + 30 * DASHBOARD_DAY_MS } },
    })
    const [linus, grace] = [await world.home(LINUS), await world.home(GRACE)]
    const real = world.store.amend.bind(world.store)
    let waiting = 0
    let bothRead = () => {}
    const both = new Promise<void>((resolve) => {
      bothRead = resolve
    })
    world.store.amend = (async (collection: any, workspaceId: any, id: any, change: any) => {
      if (collection === 'members' && workspaceId === 'ws_engines' && change.set?.status === 'active') {
        waiting += 1
        if (waiting === 2) bothRead()
        await both
      }
      return real(collection, workspaceId, id, change)
    }) as typeof world.store.amend
    const answers = await Promise.all([
      codeOf(runDashboardMethod(accountJoin, linus, { id: first })),
      codeOf(runDashboardMethod(accountJoin, grace, { id: second })),
    ])
    world.store.amend = real
    const team = await world.store.list('members', { workspaceId: 'ws_engines', filters: { status: 'active' }, limit: 10, offset: 0 })
    expect(team.total).toBeLessThanOrEqual(2)
    expect(answers).toContain('invitation_full')
    const rows = await Promise.all([world.rowOf('ws_engines', first), world.rowOf('ws_engines', second)])
    for (const row of rows.filter((entry) => entry?.status === 'invited')) {
      expect(row).toMatchObject({ userId: null, invitedAt: START, lastActiveAt: null, twoFactor: false })
    }
    if (team.total === 1) expect(await codeOf(runDashboardMethod(accountJoin, linus, { id: first }))).toBe('done')
  })

  test('declining in one tab never undoes the joining of another, and the other way round', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const linus = await world.home(LINUS)
    const crossed = async (inTheMiddle: (id: string) => Promise<unknown>, beforeTheRead: boolean) => {
      const id = await world.invite('ws_engines', ADA, 'linus@example.com')
      const [real, remove] = [world.store.amend.bind(world.store), world.store.remove.bind(world.store)]
      let once = false
      const meanwhile = async () => {
        if (once) return
        once = true
        await inTheMiddle(id)
      }
      if (beforeTheRead) {
        world.store.amend = (async (...asked: Parameters<typeof real>) => {
          await meanwhile()
          return real(...asked)
        }) as typeof world.store.amend
      } else {
        world.store.remove = (async (...asked: Parameters<typeof remove>) => {
          await meanwhile()
          return remove(...asked)
        }) as typeof world.store.remove
      }
      const answer = await codeOf(runDashboardMethod(accountDecline, linus, { id }))
      world.store.amend = real
      world.store.remove = remove
      return { id, answer }
    }
    const told: string[] = []
    const joining = async (id: string) => {
      told.push(await codeOf(runDashboardMethod(accountJoin, linus, { id })))
    }
    const lost = await crossed(joining, false)
    expect([lost.answer, told]).toEqual(['done', ['invitation_gone']])
    expect(await world.rowOf('ws_engines', lost.id)).toBeNull()
    const kept = await crossed(joining, true)
    expect([kept.answer, told]).toEqual(['invitation_gone', ['invitation_gone', 'done']])
    expect(await world.rowOf('ws_engines', kept.id)).toMatchObject({ status: 'active', userId: LINUS.id })
  })

  test('joining that was asked before it was declined, and written after, seats nobody who is then removed', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const linus = await world.home(LINUS)
    const id = await world.invite('ws_engines', ADA, LINUS.email)
    const [amend, remove] = [world.store.amend.bind(world.store), world.store.remove.bind(world.store)]
    const [marked, answered] = [Promise.withResolvers<void>(), Promise.withResolvers<void>()]
    let declining: Promise<string> | null = null
    world.store.amend = (async (...asked: Parameters<typeof amend>) => {
      if (asked[0] !== 'members') return amend(...asked)
      if (declining) {
        const mark = await amend(...asked)
        marked.resolve()
        return mark
      }
      declining = codeOf(runDashboardMethod(accountDecline, linus, { id }))
      await marked.promise
      const seat = await amend(...asked)
      answered.resolve()
      return seat
    }) as typeof world.store.amend
    world.store.remove = (async (...asked: Parameters<typeof remove>) => {
      await answered.promise
      return remove(...asked)
    }) as typeof world.store.remove
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id }))).toBe('invitation_gone')
    expect(await declining!).toBe('done')
    expect(await world.rowOf('ws_engines', id)).toBeNull()
  })
})

describe.each(Object.keys(STORES))('one seat for one person on the %s store', (kind) => {
  test('a member who is removed leaves with every other seat and invitation of theirs', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const grace = await world.home(GRACE)
    const first = await world.invite('ws_engines', ADA, GRACE.email, 'admin')
    expect(await codeOf(runDashboardMethod(accountJoin, grace, { id: first }))).toBe('done')
    const second = await world.invite('ws_engines', ADA, 'grace@new.example', 'admin')
    const other = await world.invite('ws_engines', ADA, LINUS.email)
    const moved: DashboardSessionUser = { ...GRACE, email: 'grace@new.example' }
    const seat = await world.rowOf('ws_engines', first)
    await world.store.replace('members', { ...seat!, email: moved.email })
    expect(await invitationsOf(world.store, START, moved)).toEqual([])
    await runDashboardMethod(membersRemove, world.as(ADA, 'ws_engines'), { id: first })
    expect(await world.rowOf('ws_engines', second)).toBeNull()
    expect(await invitationsOf(world.store, START, moved)).toEqual([])
    expect(await world.rowOf('ws_engines', other)).toMatchObject({ status: 'invited' })
    const owners = await world.store.list('members', { workspaceId: 'ws_engines', filters: { role: 'owner' }, limit: 5, offset: 0 })
    expect(owners.rows.map((row) => row.email)).toEqual([ADA.email])
  })

  test('two invitations to one address, joined in the same moment, never seat the person twice', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const linus = await world.home(LINUS)
    const first = await world.invite('ws_engines', ADA, LINUS.email)
    const again = await world.rowOf('ws_engines', first)
    await world.store.put('members', { ...again!, id: 'mem_again' })
    const seated = async () =>
      (await membershipsOf(world.store, LINUS.id)).filter((row) => row.workspaceId === 'ws_engines').length
    await Promise.all([first, 'mem_again'].map((id) => codeOf(runDashboardMethod(accountJoin, linus, { id }))))
    expect(await seated()).toBeLessThanOrEqual(1)
    if ((await seated()) === 0) await runDashboardMethod(accountJoin, linus, { id: first })
    expect(await seated()).toBe(1)
    expect(await codeOf(runDashboardMethod(accountJoin, linus, { id: 'mem_again' }))).toBe('invitation_gone')
  })

  test('access that lasts one hour brings nobody in and raises nobody, and a lasting key does', async () => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const id = await world.invite('ws_engines', ADA, LINUS.email, 'viewer')
    const session = world.as(ADA, 'ws_engines')
    const program = (expiresAt: number | null): DashboardContext => ({
      ...session,
      actor: { ...session.actor, kind: 'key', userId: null, keyId: 'key_cli', role: null, email: '', expiresAt },
    })
    const hour = program(START + 3_600_000)
    expect(await codeOf(runDashboardMethod(membersInvite, hour, { email: EVE.email }))).toBe('access_too_short')
    expect(await codeOf(runDashboardMethod(membersUpdate, hour, { id, role: 'admin' }))).toBe('access_too_short')
    expect(await codeOf(runDashboardMethod(membersUpdate, hour, { id, resend: true }))).toBe('access_too_short')
    expect(await world.rowOf('ws_engines', id)).toMatchObject({ role: 'viewer' })
    const lasting = program(null)
    expect(await codeOf(runDashboardMethod(membersInvite, lasting, { email: EVE.email }))).toBe('done')
    expect(await codeOf(runDashboardMethod(membersUpdate, lasting, { id, role: 'admin' }))).toBe('done')
    expect(await codeOf(runDashboardMethod(membersRemove, hour, { id }))).toBe('done')
  })
})

describe.each(Object.keys(STORES))('an invitation whose letter does not leave, on the %s store', (kind) => {
  const LISTED = 'grace@example.com is on the suppression list of the account.'
  const seatsOf = async ({ store }: ReturnType<typeof worldOf>) =>
    (await store.rows('members', { workspaceId: 'ws_engines', limit: 100, offset: 0 })).map(({ email }) => email).toSorted()
  const engines = async (answer: DashboardTransportResult) => {
    const world = worldOf(kind)
    await world.workspace('ws_engines', 'Engines', ADA)
    const asked = { answer }
    world.ports.mail = async (mail) => {
      world.sent.push(mail)
      return asked.answer
    }
    return { ...world, asked }
  }
  const TAKEN: DashboardTransportResult = { accepted: true, detail: '' }

  test('is not made, says why, and can be made once the letter leaves', async () => {
    const world = await engines({ accepted: false, detail: LISTED })
    const invited = world.invite('ws_engines', ADA, GRACE.email)
    await expect(invited).rejects.toMatchObject({ code: 'send_refused', message: expect.stringContaining(LISTED) })
    expect(await seatsOf(world)).toEqual([ADA.email])
    world.asked.answer = { accepted: false, unreachable: true, detail: 'No answer.' }
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('platform_unreachable')
    expect(await seatsOf(world)).toEqual([ADA.email])
    world.asked.answer = TAKEN
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('done')
    expect(await seatsOf(world)).toEqual([ADA.email, GRACE.email])
    expect(world.sent).toHaveLength(3)
  })

  test('stands when nobody can say whether the letter left', async () => {
    const world = await engines({ accepted: false, unreachable: true, doubtful: true, detail: 'No answer.' })
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('done')
    expect(await seatsOf(world)).toEqual([ADA.email, GRACE.email])
  })

  test('keeps the time it had when it is sent again in vain', async () => {
    const world = await engines(TAKEN)
    const id = await world.invite('ws_engines', ADA, GRACE.email)
    const before = await world.rowOf('ws_engines', id)
    world.clock.now += DASHBOARD_DAY_MS
    world.asked.answer = { accepted: false, detail: LISTED }
    const again = () => runDashboardMethod(membersUpdate, world.as(ADA, 'ws_engines'), { id, resend: true, role: 'admin' })
    expect(await codeOf(again())).toBe('send_refused')
    expect(await world.rowOf('ws_engines', id)).toEqual(before)
    world.asked.answer = TAKEN
    expect(await codeOf(again())).toBe('done')
    expect(await world.rowOf('ws_engines', id)).toMatchObject({ role: 'admin', invitedAt: world.clock.now })
  })

  test('goes to one address three times a day, sent again or made anew', async () => {
    const world = await engines(TAKEN)
    const id = await world.invite('ws_engines', ADA, GRACE.email)
    const again = () => codeOf(runDashboardMethod(membersUpdate, world.as(ADA, 'ws_engines'), { id, resend: true }))
    expect([await again(), await again(), await again()]).toEqual(['done', 'done', 'rate_limited'])
    expect(world.sent).toHaveLength(3)
    await runDashboardMethod(membersRemove, world.as(ADA, 'ws_engines'), { id })
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('rate_limited')
    world.clock.now += DASHBOARD_DAY_MS
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('done')
    expect(world.sent).toHaveLength(4)
  })

  test('is made all the same for the owner of a server of its own, who copies its link', async () => {
    const world = await engines({ accepted: false, detail: LISTED })
    Object.assign(world.ports, { selfHosted: true, passwords: true, sign: (value: string) => signedWith(SECRET, value) })
    expect(await codeOf(world.invite('ws_engines', ADA, GRACE.email))).toBe('send_refused')
    await serverOwnerNamed(world.store, world.ports, ADA.id)
    const invited = await runDashboardMethod(membersInvite, world.as(ADA, 'ws_engines'), { email: GRACE.email })
    expect(invited.invitationUrl).toStartWith(`${APP}${APP_PATHS.DASHBOARD_INVITATION}?token=`)
    expect(await seatsOf(world)).toEqual([ADA.email, GRACE.email])
  })
})

describe('an invitation over REST', () => {
  test('waits for a signed-in person, and a visitor or a key learns nothing of it', async () => {
    const db = sqliteD1()
    const env: DashboardEnv = { AUTH_SECRET: SECRET, APP_URL: APP, API_URL: API, DB: db }
    const store = d1DashboardStore(db)
    const sent: DashboardSystemMail[] = []
    const ports: DashboardPorts = {
      ...dashboardPorts(),
      sign: (value) => signedWith(SECRET, value),
      appUrl: APP,
      apiUrl: API,
      mail: async (mail) => {
        sent.push(mail)
        return { accepted: true, detail: '' }
      },
    }
    const auth = createDashboardAuth(env, store, ports)
    const app = dashboardGroupApp({ store: () => store, ports: () => ports, auth: () => auth, platform: () => null })
    let visitors = 0
    const browser = (key?: string) => {
      visitors += 1
      const from = `203.0.113.${visitors}`
      const jar = new Map<string, string>()
      return async (method: string, path: string, body?: unknown) => {
        const answer = await app.fetch(
          new Request(`${API}${path}`, {
            method,
            headers: {
              'cf-connecting-ip': from,
              ...(key ? { authorization: `Bearer ${key}` } : { origin: APP }),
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
          jar.set(pair.slice(0, at), pair.slice(at + 1))
        }
        return { status: answer.status, body: (await answer.json().catch(() => null)) as any }
      }
    }
    const signedIn = async (email: string) => {
      const call = browser()
      await call('POST', API_PATHS.DASHBOARD_AUTH_SEND_CODE, { email, type: 'sign-in' })
      const mail = [...sent].reverse().find((entry) => entry.to === email && /sign-in code/.test(entry.subject))
      const otp = /\b(\d{6})\b/.exec(mail?.text ?? '')?.[1]
      expect((await call('POST', API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE, { email, otp })).status).toBe(200)
      return call
    }
    const ada = await signedIn('ada@example.com')
    const home = (await ada('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.id as string
    const row = (await store.get('workspaces', home, home))!
    await store.replace('workspaces', { ...row, plan: { ...row.plan, id: 'pro', name: 'Pro' } })
    const invited = await ada('POST', API_PATHS.DASHBOARD_MEMBERS, { email: 'linus@example.com', role: 'admin' })
    const join = fillPath(API_PATHS.DASHBOARD_ACCOUNT_INVITATION_JOIN, { id: invited.body.id })
    const one = fillPath(API_PATHS.DASHBOARD_ACCOUNT_INVITATION, { id: invited.body.id })
    const key = (await ada('POST', API_PATHS.DASHBOARD_API_KEYS, { name: 'CI', access: 'full' })).body.token
    for (const [who, status] of [[browser(), 401], [browser(key), 403]] as [ReturnType<typeof browser>, number][]) {
      expect((await who('GET', API_PATHS.DASHBOARD_ACCOUNT_INVITATIONS)).status).toBe(status)
      expect((await who('POST', join)).status).toBe(status)
      expect((await who('DELETE', one)).status).toBe(status)
    }
    expect((await ada('POST', join)).body.error.code).toBe('invitation_gone')
    const linus = await signedIn('linus@example.com')
    expect((await linus('GET', API_PATHS.DASHBOARD_WORKSPACE)).body.name).toBe("linus's workspace")
    expect((await linus('GET', API_PATHS.DASHBOARD_ACCOUNT_INVITATIONS)).body.invitations).toMatchObject([
      { id: invited.body.id, workspace: "ada's workspace", role: 'admin', invitedBy: 'ada' },
    ])
    expect((await linus('POST', join)).body).toMatchObject({ id: home, role: 'admin', current: false })
    expect((await linus('GET', API_PATHS.DASHBOARD_ACCOUNT)).body.workspaces).toHaveLength(2)
  })
})
