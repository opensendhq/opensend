import { DASHBOARD_ROLE_SCOPES } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_TWO_FACTOR_CHECKS } from '#api/constants/dashboard-two-factor'
import { DashboardError } from '#api/lib/dashboard/errors'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardMethods } from '#api/lib/dashboard/methods'
import { docsWorldFor } from '#api/testing/docs-world'
import type { DashboardContext, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardDocsWorld } from '#api/types/interfaces/dashboard-docs-world'
import { describe, expect, test } from 'bun:test'

const HOME = 'ws_demo'
const FAR = 'ws_far'
const FAR_USER = 'usr_far'
const FAR_EMAIL = 'far@stranger.example'
const EVERY_ROW = { limit: 100_000, offset: 0 }
const MAIL = { from: `Far <${FAR_EMAIL}>`, subject: 'Hello', html: '<p>Hello</p>' }
const ON_EVENT = { kind: 'event', event: 'order.paid' }

const flow = (trigger: unknown, step: unknown): unknown => ({
  name: 'Far',
  trigger,
  steps: [{ id: 'one', ...(step as object) }],
})

const NAMED_IN_PASSING: [string, unknown][] = [
  ['emails.send', { ...MAIL, to: ['x@example.com'], template: { id: 'tmpl_05' } }],
  ['emails.send', { ...MAIL, to: ['x@example.com'], topicId: 'top_01' }],
  ['broadcasts.create', { ...MAIL, name: 'Far', audienceId: 'aud_01', topicId: 'top_01' }],
  ['broadcasts.list', { audienceId: 'aud_01' }],
  ['contacts.list', { audienceId: 'aud_01' }],
  ['contacts.create', { email: 'new@example.com', audienceIds: ['aud_01'] }],
  ['contacts.create', { email: 'new@example.com', topics: { top_01: 'opt_in' } }],
  ['events.send', { name: 'cart.abandoned', contactId: 'con_0123594d7690360bf2986a91', data: {} }],
  ['apiKeys.create', { name: 'Far', domainId: 'dom_01' }],
  ['logs.list', { keyId: 'key_01' }],
  ['logs.list', { resourceId: 'em_09' }],
]

const NAMED_BY_A_FLOW: [string, unknown][] = [
  ['the audience of an event', flow({ ...ON_EVENT, audienceId: 'aud_01' }, { kind: 'exit' })],
  ['the audience of a schedule', flow({ kind: 'schedule', audienceId: 'aud_01' }, { kind: 'exit' })],
  ['an audience to join', flow(ON_EVENT, { kind: 'add_to_audience', audienceId: 'aud_01' })],
  ['an audience to leave', flow(ON_EVENT, { kind: 'remove_from_audience', audienceId: 'aud_01' })],
  ['a webhook', flow(ON_EVENT, { kind: 'webhook', webhookId: 'wh_01' })],
]

const rowsOf = async (store: DashboardStore, workspaceId: string): Promise<string> => {
  const read = await Promise.all(
    Object.values(DASHBOARD_COLLECTIONS).map(async (collection) => [
      collection,
      (await store.list(collection, { workspaceId, ...EVERY_ROW })).rows,
    ]),
  )
  return JSON.stringify(read)
}

const strangerIn = async (world: DashboardDocsWorld, alone: boolean): Promise<DashboardContext> => {
  const { store, ports } = world
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, HOME, HOME)
  const { rows } = await store.list(DASHBOARD_COLLECTIONS.MEMBERS, { workspaceId: HOME, ...EVERY_ROW })
  const owner = rows.find((row) => row.role === DASHBOARD_MEMBER_ROLES.OWNER)
  if (!workspace || !owner) throw new Error('the documented workspace has no owner')
  if (alone) await store.removeWorkspace(HOME)
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, {
    ...structuredClone(workspace),
    id: FAR,
    workspaceId: FAR,
    name: 'Far',
    slug: 'far',
    billingEmail: FAR_EMAIL,
  })
  await store.put(DASHBOARD_COLLECTIONS.MEMBERS, {
    ...structuredClone(owner),
    id: 'mem_far',
    workspaceId: FAR,
    userId: FAR_USER,
    name: 'Far Away',
    email: FAR_EMAIL,
  })
  const person = { id: FAR_USER, name: 'Far Away', email: FAR_EMAIL, image: null }
  return {
    store,
    ports: { ...ports, mail: async () => ({ accepted: true, detail: '' }) },
    people: {
      updateUser: async (_, changes) => ({ ...person, name: changes.name ?? person.name }),
      twoFactorCheck: async () => DASHBOARD_TWO_FACTOR_CHECKS.PASSED,
      emailTaken: async () => false,
      changeEmail: async (_, email) => ({ ...person, email }),
      removePerson: async () => true,
    },
    actor: {
      kind: DASHBOARD_ACTOR_KINDS.SESSION,
      workspaceId: FAR,
      userId: FAR_USER,
      keyId: null,
      name: person.name,
      email: FAR_EMAIL,
      image: null,
      role: DASHBOARD_MEMBER_ROLES.OWNER,
      scopes: DASHBOARD_ROLE_SCOPES[DASHBOARD_MEMBER_ROLES.OWNER],
      domainId: null,
      mode: DASHBOARD_MODES.LIVE,
      twoFactor: true,
    },
  }
}

const called = async (context: DashboardContext, name: string, input: unknown): Promise<unknown> => {
  const method = dashboardMethods().find((candidate) => candidate.name === name)
  if (!method) throw new Error(`there is no method ${name}`)
  try {
    return await runDashboardMethod(method, context, structuredClone(input))
  } catch (cause) {
    if (!(cause instanceof DashboardError)) throw cause
    return { refused: cause.code, message: cause.message }
  }
}

const asStranger = async (name: string, input: unknown, alone: boolean) => {
  const world = await docsWorldFor(name)
  const context = await strangerIn(world, alone)
  const before = await rowsOf(world.store, HOME)
  const answer = JSON.stringify(await called(context, name, input))
  return { answer, untouched: (await rowsOf(world.store, HOME)) === before }
}

const strangersFindNothing = async (calls: [string, unknown][]): Promise<string[]> => {
  const reached: string[] = []
  for (const [name, input] of calls) {
    const beside = await asStranger(name, input, false)
    const alone = await asStranger(name, input, true)
    if (!beside.untouched) reached.push(`${name} changed a row of the other workspace`)
    if (beside.answer !== alone.answer) reached.push(`${name} answered from the other workspace`)
  }
  return reached
}

describe('somebody else’s workspace', () => {
  test('no method reads or changes it, called with the ids of its rows', async () => {
    const documented = dashboardMethods().map((method): [string, unknown] => [method.name, method.sample])
    expect(await strangersFindNothing(documented)).toEqual([])
  }, 60_000)

  test('nor one that names a row of it beside its own', async () => {
    expect(await strangersFindNothing(NAMED_IN_PASSING)).toEqual([])
  }, 30_000)

  test.each(NAMED_BY_A_FLOW)('an automation cannot be published with %s of it', async (_, input) => {
    const world = await docsWorldFor('automations.create')
    const context = await strangerIn(world, false)
    const before = await rowsOf(world.store, HOME)
    const made = (await called(context, 'automations.create', input)) as { id: string }
    expect(await called(context, 'automations.publish', { id: made.id })).toMatchObject({
      refused: 'automation_incomplete',
    })
    expect(await rowsOf(world.store, HOME)).toBe(before)
  })
})
