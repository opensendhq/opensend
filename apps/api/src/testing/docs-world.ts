import { DASHBOARD_ASK_OPEN_TOOL } from '#api/constants/dashboard-ask'
import { DASHBOARD_TWO_FACTOR_CHECKS } from '#api/constants/dashboard-two-factor'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_DEMO_USER_ID,
  DASHBOARD_DEMO_WORKSPACE_ID,
  DASHBOARD_ERROR_STATUS,
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_HEX_RADIX,
  DASHBOARD_ROLE_SCOPES,
  DASHBOARD_SERVER_ROW_ID,
} from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_ALONE_CALLS,
  DASHBOARD_DOCS_CODE_MAILED_CALLS,
  DASHBOARD_DOCS_API_URL,
  DASHBOARD_DOCS_APP_URL,
  DASHBOARD_DOCS_ASK_TURNS,
  DASHBOARD_DOCS_AUTOMATION,
  DASHBOARD_DOCS_BACKFILL_ABOUT,
  DASHBOARD_DOCS_BACKFILL_CALLS,
  DASHBOARD_DOCS_BACKFILL_ID,
  DASHBOARD_DOCS_BACKFILL_NAME,
  DASHBOARD_DOCS_BACKFILL_STEPS,
  DASHBOARD_DOCS_BACKFILL_TRIGGER,
  DASHBOARD_DOCS_CHECKOUT_URL,
  DASHBOARD_DOCS_CUSTOMER_ID,
  DASHBOARD_DOCS_DESIGNED,
  DASHBOARD_DOCS_DESIGNED_BROADCAST,
  DASHBOARD_DOCS_DESIGNED_CALLS,
  DASHBOARD_DOCS_DNS_CLAIM_CODE,
  DASHBOARD_DOCS_DNS_CONNECTION,
  DASHBOARD_DOCS_DNS_LINKED_CALLS,
  DASHBOARD_DOCS_DNS_RETURNS_HERE_CALLS,
  DASHBOARD_DOCS_ENROLLMENT,
  DASHBOARD_DOCS_ENV,
  DASHBOARD_DOCS_EVENT_CONTACT,
  DASHBOARD_DOCS_EVENT_CONTACT_CHANGE,
  DASHBOARD_DOCS_EVENT_DOMAIN,
  DASHBOARD_DOCS_EVENT_DOMAIN_CHANGE,
  DASHBOARD_DOCS_EVENT_SUPPRESSED,
  DASHBOARD_DOCS_EVENT_SUPPRESSION,
  DASHBOARD_DOCS_EVENT_TOPIC,
  DASHBOARD_DOCS_EVENT_TOPIC_CHANGE,
  DASHBOARD_DOCS_FAILED,
  DASHBOARD_DOCS_FREE_PLAN_CALLS,
  DASHBOARD_DOCS_HASH_MULTIPLIER,
  DASHBOARD_DOCS_HOOK_STATUS,
  DASHBOARD_DOCS_HOSTED_LIMITS,
  DASHBOARD_DOCS_ID_PAD,
  DASHBOARD_DOCS_ID_SHAPE,
  DASHBOARD_DOCS_IMPORT_DONE_CALLS,
  DASHBOARD_DOCS_IMPORT_STARTED_CALLS,
  DASHBOARD_DOCS_IMPORT_TICKS,
  DASHBOARD_DOCS_INBOX_EVENT_STEPS,
  DASHBOARD_DOCS_INBOX_STEPS,
  DASHBOARD_DOCS_INVITATION,
  DASHBOARD_DOCS_INVITED_CALLS,
  DASHBOARD_DOCS_INVOICES,
  DASHBOARD_DOCS_PAID_PLAN,
  DASHBOARD_DOCS_PAID_USAGE,
  DASHBOARD_DOCS_PAYING_CALLS,
  DASHBOARD_DOCS_PLAN_MOVE,
  DASHBOARD_DOCS_KEY_STEP,
  DASHBOARD_DOCS_LETTER,
  DASHBOARD_DOCS_NAME_SEPARATOR,
  DASHBOARD_DOCS_NOW,
  DASHBOARD_DOCS_OWNER_KEY,
  DASHBOARD_DOCS_OWN_SERVER_CALLS,
  DASHBOARD_DOCS_PERSON,
  DASHBOARD_DOCS_PERSON_KEY,
  DASHBOARD_DOCS_PLATFORM_EVENTS,
  DASHBOARD_DOCS_PORTAL_URL,
  DASHBOARD_DOCS_ROUTED,
  DASHBOARD_DOCS_ROUTED_EVENT,
  DASHBOARD_DOCS_ROUTED_FILE_SIZE,
  DASHBOARD_DOCS_ROUTED_FILE_URL,
  DASHBOARD_DOCS_SCHEDULED_AT,
  DASHBOARD_DOCS_SECRET_WORDS,
  DASHBOARD_DOCS_SECRET_WORD_LENGTH,
  DASHBOARD_DOCS_SERVER_LIMITS,
  DASHBOARD_DOCS_STEPS,
  DASHBOARD_DOCS_SUPPRESSIONS,
  DASHBOARD_DOCS_TURNS,
  DASHBOARD_DOCS_TWO_FACTOR_CODE,
  DASHBOARD_DOCS_WEBHOOK_ID,
} from '#api/constants/dashboard-docs-world'
import { DASHBOARD_TOPIC_CHOICES } from '#api/constants/dashboard-people'
import {
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_STATUSES,
} from '#api/constants/dashboard-automations'
import { accountEdit } from '#api/lib/dashboard/account-email'
import { flowIdOf } from '#api/lib/dashboard/automation-flow'
import { blankState } from '#api/lib/dashboard/automation-session'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_MEMBER_NOTICES_ON } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_SIGN_UPS,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { stripeBilling } from '#api/lib/dashboard/billing-stripe'
import { broadcastsUpdate } from '#api/lib/dashboard/broadcasts'
import { domainsVerify } from '#api/lib/dashboard/domains'
import { memoryFiles } from '#api/lib/dashboard/files'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { importsCreate } from '#api/lib/dashboard/imports'
import { DASHBOARD_PLATFORM_EVENTS } from '#api/constants/dashboard-platform'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { dashboardSelfHostedPlan } from '#api/constants/dashboard-plans'
import { dashboardPlatform } from '#api/lib/dashboard/platform'
import { dashboardPorts, platformPortsOf, vaultOf } from '#api/lib/dashboard/ports'
import { signedWith } from '#api/lib/dashboard/seal'
import { demoSeed } from '#api/lib/dashboard/seed'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import { templatesUpdate } from '#api/lib/dashboard/templates'
import { webhookSecretOf } from '#api/lib/dashboard/webhook-delivery'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import { fakeImages } from '#api/testing/fake-images'
import { fakeInboundBytes, fakeInboundFiles } from '#api/testing/fake-inbound-files'
import { fakePlatform } from '#api/testing/fake-platform'
import { fakeResend } from '#api/testing/fake-resend'
import type {
  DashboardContext,
  DashboardMethod,
  DashboardPorts,
  DashboardSeed,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardDocsClient,
  DashboardDocsRun,
  DashboardDocsSent,
} from '#api/types/interfaces/dashboard-docs'
import type {
  DashboardDocsAskTurn,
  DashboardDocsEventRun,
  DashboardDocsPost,
  DashboardDocsWorld,
} from '#api/types/interfaces/dashboard-docs-world'
import type { DashboardDocsModelResult } from '#api/types/types/dashboard-docs-world'
import { MockLanguageModelV3 } from 'ai/test'
import { createOpenSend, OpenSendError } from '@open-send/sdk'
import {
  OPENSEND_RETRIES,
  OPENSEND_TIMEOUT_MS,
} from '@open-send/sdk/constants/client'
import { sent } from '@open-send/sdk/request'
import type { OpenSendMethod } from '@open-send/sdk/types/interfaces/client'
import type { OpenSendEffect } from '@open-send/sdk/types/types/methods'
import type { OpenSendFetch, OpenSendNamespaces } from '@open-send/sdk/types/types/client'
import { dashboardMethods } from '#api/lib/dashboard/methods'

const hexOf = (seed: number): string =>
  Array.from({ length: DASHBOARD_DOCS_SECRET_WORDS }, (_, index) =>
    (Math.imul(seed * DASHBOARD_DOCS_SECRET_WORDS + index + 1, DASHBOARD_DOCS_HASH_MULTIPLIER) >>> 0)
      .toString(DASHBOARD_HEX_RADIX)
      .padStart(DASHBOARD_DOCS_SECRET_WORD_LENGTH, '0'),
  ).join('')

const startsOf = (seed: DashboardSeed): Map<string, number> => {
  const starts = new Map<string, number>()
  for (const rows of Object.values(seed.rows)) {
    for (const row of rows ?? []) {
      const match = DASHBOARD_DOCS_ID_SHAPE.exec(row.id)
      if (!match) continue
      const [, prefix = '', digits = ''] = match
      starts.set(prefix, Math.max(starts.get(prefix) ?? 0, Number(digits)))
    }
  }
  return starts
}

const scripted = (turns: DashboardDocsAskTurn[], prompts: unknown[]): MockLanguageModelV3 => {
  let turn = 0
  return new MockLanguageModelV3({
    doGenerate: async (options): Promise<DashboardDocsModelResult> => {
      const said = turns[Math.min(turn, turns.length - 1)]
      const offered = new Set((options.tools ?? []).map((tool) => tool.name))
      const closed = Boolean(said?.tool) && !offered.has(said?.tool ?? '')
      const opens = closed && offered.has(DASHBOARD_ASK_OPEN_TOOL)
      if (!opens) prompts.push(options.prompt)
      if (!opens) turn += 1
      const content: DashboardDocsModelResult['content'] = []
      if (opens) {
        content.push({
          type: 'tool-call',
          toolCallId: `open_${turn}`,
          toolName: DASHBOARD_ASK_OPEN_TOOL,
          input: JSON.stringify({ names: [said?.tool] }),
        })
        return {
          content,
          finishReason: { unified: 'tool-calls', raw: undefined },
          usage: {
            inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
            outputTokens: { total: 1, text: 1, reasoning: 0 },
          },
          warnings: [],
        }
      }
      if (said?.text) content.push({ type: 'text', text: said.text })
      if (said?.tool) {
        content.push({
          type: 'tool-call',
          toolCallId: `call_${turn}`,
          toolName: said.tool,
          input: JSON.stringify(said.args),
        })
      }
      return {
        content,
        finishReason: { unified: said?.tool ? 'tool-calls' : 'stop', raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
          outputTokens: { total: 1, text: 1, reasoning: 0 },
        },
        warnings: [],
      }
    },
  })
}

const clientOf = (key: string, fetch: OpenSendFetch): DashboardDocsClient => ({
  namespaces: createOpenSend(key, { baseUrl: DASHBOARD_DOCS_API_URL, fetch }) as unknown as OpenSendNamespaces,
  raw: (method, input) =>
    sent(
      {
        apiKey: key,
        baseUrl: DASHBOARD_DOCS_API_URL,
        fetch,
        timeoutMs: OPENSEND_TIMEOUT_MS,
        maxRetries: OPENSEND_RETRIES,
      },
      method,
      [input],
    ),
})

const entryOf = (method: DashboardMethod): OpenSendMethod => ({
  name: method.name,
  namespace: method.namespace,
  call: method.call,
  verb: method.http.method,
  path: method.http.path,
  title: method.title,
  description: method.description,
  effect: method.effect as OpenSendEffect,
  tool: null,
  idOnly: false,
})

const called = (client: DashboardDocsClient, name: string, input: unknown): Promise<unknown> => {
  const [namespace = '', call = ''] = name.split(DASHBOARD_DOCS_NAME_SEPARATOR)
  const run = client.namespaces[namespace]?.[call]
  if (run) return run(input)
  const method = dashboardMethods().find((candidate) => candidate.name === name)
  if (!method) throw new Error(`${DASHBOARD_DOCS_FAILED}: ${name}`)
  return client.raw(entryOf(method), input)
}

const tokenOf = (made: unknown): string =>
  typeof made === 'object' && made !== null && 'token' in made ? String(made.token) : ''

const withMembersAutomation = async (store: DashboardStore): Promise<void> => {
  const id = DASHBOARD_DOCS_BACKFILL_ID
  const now = DASHBOARD_DOCS_NOW
  const workspaceId = DASHBOARD_DEMO_WORKSPACE_ID
  const trigger = DASHBOARD_DOCS_BACKFILL_TRIGGER
  const settings = DASHBOARD_AUTOMATION_SETTINGS
  const steps = DASHBOARD_DOCS_BACKFILL_STEPS
  await store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    id,
    workspaceId,
    createdAt: now,
    updatedAt: now,
    name: DASHBOARD_DOCS_BACKFILL_NAME,
    description: DASHBOARD_DOCS_BACKFILL_ABOUT,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    pauseMode: null,
    pausedReason: null,
    pausedDetail: '',
    cancelBefore: null,
    trigger,
    settings,
    stepCount: steps.length,
    version: 1,
    publishedAt: now,
    changed: false,
    live: { trigger, settings, waits: [] },
  })
  for (const version of [0, 1]) {
    await store.put(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, {
      id: flowIdOf(id, version),
      workspaceId,
      createdAt: now,
      updatedAt: now,
      automationId: id,
      version,
      steps,
      trigger: version > 0 ? trigger : null,
      settings: version > 0 ? settings : null,
      publishedAt: version > 0 ? now : null,
    })
  }
  await store.put(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, blankState(workspaceId, id, now))
}

export const docsWorld = async (
  turns: DashboardDocsAskTurn[] = DASHBOARD_DOCS_ASK_TURNS,
): Promise<DashboardDocsWorld> => {
  const seed = demoSeed(DASHBOARD_DOCS_NOW)
  const store = memoryDashboardStore(seed)
  const platform = fakePlatform(DASHBOARD_DOCS_OWNER_KEY, () => DASHBOARD_DOCS_NOW)
  const counts = startsOf(seed)
  const posts: DashboardDocsPost[] = []
  const sent: DashboardDocsSent[] = []
  const prompts: unknown[] = []
  const model = scripted(turns, prompts)
  let secrets = 0
  const keyed = new Map<string, string>()
  const routed = fakeInboundFiles()
  routed.hold(DASHBOARD_DOCS_ROUTED_FILE_URL, fakeInboundBytes(DASHBOARD_DOCS_ROUTED_FILE_SIZE))
  const base: DashboardPorts = {
    ...dashboardPorts(),
    now: () => DASHBOARD_DOCS_NOW,
    id: (prefix) => {
      const next = (counts.get(prefix) ?? 0) + 1
      counts.set(prefix, next)
      return `${prefix}_${String(next).padStart(DASHBOARD_DOCS_ID_PAD, '0')}`
    },
    idFor: (prefix, key) => {
      const id = keyed.get(key) ?? base.id(prefix)
      keyed.set(key, id)
      return Promise.resolve(id)
    },
    secret: (prefix) => {
      secrets += 1
      return `${prefix}${hexOf(secrets)}`
    },
    lookup: () => Promise.resolve([]),
    read: fakeResend().read,
    download: fakeImages().download,
    downloadFile: routed.downloadFile,
    files: memoryFiles(),
    sleep: () => Promise.resolve(),
    vault: vaultOf(DASHBOARD_DOCS_ENV.AUTH_SECRET ?? ''),
    post: (url, body, headers) => {
      posts.push({ url, body, headers })
      return Promise.resolve({ status: DASHBOARD_DOCS_HOOK_STATUS })
    },
  }
  const link = dashboardPlatform(DASHBOARD_DOCS_ENV, store, base, {
    fetcher: platform.fetcher,
    maxRetries: 0,
  })
  const billing = stripeBilling(DASHBOARD_DOCS_ENV)
  const ports: DashboardPorts = {
    ...base,
    ...platformPortsOf(link, DASHBOARD_DOCS_ENV),
    apiUrl: DASHBOARD_DOCS_API_URL,
    appUrl: DASHBOARD_DOCS_APP_URL,
    sign: (value) => signedWith(DASHBOARD_DOCS_ENV.AUTH_SECRET ?? '', value),
    billing: billing && {
      ...billing,
      customer: () => Promise.resolve(DASHBOARD_DOCS_CUSTOMER_ID),
      mailTo: () => Promise.resolve(),
      checkout: (request) => Promise.resolve(`${DASHBOARD_DOCS_CHECKOUT_URL}${request.planId}`),
      portal: () => Promise.resolve(DASHBOARD_DOCS_PORTAL_URL),
      invoices: () => Promise.resolve(DASHBOARD_DOCS_INVOICES),
      preview: () => Promise.resolve(DASHBOARD_DOCS_PLAN_MOVE),
      move: () => Promise.resolve(DASHBOARD_DOCS_PLAN_MOVE),
    },
    model: () => Promise.resolve(model),
  }
  const app = dashboardGroupApp({
    store: () => store,
    ports: () => ports,
    auth: () => null,
    platform: () => link,
  })
  const through =
    (signedIn: boolean): OpenSendFetch =>
    async (input, init) => {
      const request = new Request(input, init)
      if (signedIn) request.headers.delete(DASHBOARD_AUTHORIZATION_HEADER)
      sent.push({
        verb: request.method,
        url: request.url,
        body: typeof init?.body === 'string' ? init.body : null,
        headers: Object.fromEntries(request.headers),
      })
      return app.fetch(request, DASHBOARD_DOCS_ENV)
    }
  const event = async (type: string, data: Record<string, unknown>): Promise<void> => {
    const text = JSON.stringify({
      id: base.id(DASHBOARD_ID_PREFIXES.EVENT),
      type,
      createdAt: new Date(DASHBOARD_DOCS_NOW).toISOString(),
      data,
    })
    const path = fillPath(API_PATHS.DASHBOARD_PLATFORM_EVENTS, {
      workspaceId: DASHBOARD_DEMO_WORKSPACE_ID,
    })
    const answer = await app.fetch(
      new Request(`${DASHBOARD_DOCS_API_URL}${path}`, {
        method: DASHBOARD_HTTP_METHODS.POST,
        headers: await platform.signed(platform.state.hooks[0]?.secret ?? '', text),
        body: text,
      }),
      DASHBOARD_DOCS_ENV,
    )
    if (!answer.ok) throw new Error(`${DASHBOARD_DOCS_FAILED}: ${type} ${await answer.text()}`)
  }

  const person = clientOf(DASHBOARD_DOCS_PERSON_KEY, through(true))
  let key = ''
  for (const step of DASHBOARD_DOCS_STEPS) {
    const made = await called(person, step.call, step.input)
    if (step.call === DASHBOARD_DOCS_KEY_STEP) key = tokenOf(made)
  }
  const [workspace = ''] = Object.values(platform.state.profiles)
  platform.state.suppressions.push(
    ...DASHBOARD_DOCS_SUPPRESSIONS.map((row) => ({ ...row, workspace })),
  )
  platform.state.dnsConnections.push({ ...structuredClone(DASHBOARD_DOCS_DNS_CONNECTION), workspace })
  platform.state.dnsClaims.push({ code: DASHBOARD_DOCS_DNS_CLAIM_CODE, workspace })
  await event(DASHBOARD_DOCS_ROUTED_EVENT, DASHBOARD_DOCS_ROUTED)
  for (const step of DASHBOARD_DOCS_INBOX_STEPS) await called(person, step.call, step.input)
  if (!key || !workspace) throw new Error(DASHBOARD_DOCS_FAILED)
  posts.length = 0
  sent.length = 0
  return { store, ports, platform, posts, sent, prompts, key, through, event }
}

const aloneIn = async (store: DashboardStore): Promise<void> => {
  const members = await store.list(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId: DASHBOARD_DEMO_WORKSPACE_ID,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  for (const member of members.rows) {
    if (member.userId === DASHBOARD_DEMO_USER_ID) continue
    await store.remove(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_DEMO_WORKSPACE_ID, member.id)
  }
}

const workspaceChanged = async (
  store: DashboardStore,
  changed: (workspace: DashboardWorkspaceRow) => Partial<DashboardWorkspaceRow>,
): Promise<void> => {
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    DASHBOARD_DEMO_WORKSPACE_ID,
    DASHBOARD_DEMO_WORKSPACE_ID,
  )
  if (!workspace) return
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, { ...workspace, ...changed(workspace) })
}

const onFreePlan = (store: DashboardStore): Promise<void> =>
  workspaceChanged(store, ({ plan }) => ({ plan: { ...plan, id: DASHBOARD_FREE_PLAN.id } }))

const paysForPro = (store: DashboardStore): Promise<void> =>
  workspaceChanged(store, ({ plan, usage }) => ({
    customerId: DASHBOARD_DOCS_CUSTOMER_ID,
    plan: { ...plan, ...DASHBOARD_DOCS_PAID_PLAN },
    usage: { ...usage, ...DASHBOARD_DOCS_PAID_USAGE },
  }))

const onHostedPlan = (store: DashboardStore): Promise<void> =>
  workspaceChanged(store, ({ plan }) => ({ plan: { ...plan, ...dashboardSelfHostedPlan('') } }))

const invitedElsewhere = async (store: DashboardStore): Promise<void> => {
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    DASHBOARD_DEMO_WORKSPACE_ID,
    DASHBOARD_DEMO_WORKSPACE_ID,
  )
  if (!workspace) return
  const { id, workspaceId, workspace: name, slug, invitedBy } = DASHBOARD_DOCS_INVITATION
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, {
    ...workspace,
    id: workspaceId,
    workspaceId,
    name,
    slug,
    image: null,
  })
  await store.put(DASHBOARD_COLLECTIONS.MEMBERS, {
    id,
    workspaceId,
    createdAt: DASHBOARD_DOCS_NOW,
    updatedAt: DASHBOARD_DOCS_NOW,
    userId: null,
    name: DASHBOARD_DOCS_PERSON.name,
    email: DASHBOARD_DOCS_PERSON.email,
    role: DASHBOARD_MEMBER_ROLES.MEMBER,
    status: DASHBOARD_MEMBER_STATUSES.INVITED,
    invitedBy,
    invitedAt: DASHBOARD_DOCS_NOW,
    lastActiveAt: null,
    twoFactor: false,
    notices: DASHBOARD_MEMBER_NOTICES_ON,
  })
}

const onOwnServer = async (
  world: DashboardDocsWorld,
  limits: Record<string, number> = DASHBOARD_DOCS_SERVER_LIMITS,
): Promise<void> => {
  world.ports.selfHosted = true
  world.ports.passwords = true
  await world.store.put(DASHBOARD_COLLECTIONS.SERVER, {
    id: DASHBOARD_SERVER_ROW_ID,
    workspaceId: DASHBOARD_GLOBAL_SCOPE,
    createdAt: DASHBOARD_DOCS_NOW,
    updatedAt: DASHBOARD_DOCS_NOW,
    ownerUserId: DASHBOARD_DEMO_USER_ID,
    signUps: DASHBOARD_SIGN_UPS.OPEN,
    limits,
    sending: null,
    platformKey: null,
  })
}

const ownerOf = (world: DashboardDocsWorld): DashboardContext => ({
  store: world.store,
  ports: { ...world.ports, mail: async () => ({ accepted: true, detail: '' }) },
  people: {
    updateUser: async (id, changes) => ({
      id,
      name: changes.name ?? DASHBOARD_DOCS_PERSON.name,
      email: DASHBOARD_DOCS_PERSON.email,
      image: changes.image ?? null,
    }),
    twoFactorCheck: async (_, code) =>
      code === DASHBOARD_DOCS_TWO_FACTOR_CODE
        ? DASHBOARD_TWO_FACTOR_CHECKS.PASSED
        : DASHBOARD_TWO_FACTOR_CHECKS.WRONG,
    emailTaken: async () => false,
    changeEmail: async (id, email) => ({ id, name: DASHBOARD_DOCS_PERSON.name, email, image: null }),
    removePerson: async () => true,
  },
  actor: {
    kind: DASHBOARD_ACTOR_KINDS.SESSION,
    workspaceId: DASHBOARD_DEMO_WORKSPACE_ID,
    userId: DASHBOARD_DEMO_USER_ID,
    keyId: null,
    name: DASHBOARD_DOCS_PERSON.name,
    email: DASHBOARD_DOCS_PERSON.email,
    image: null,
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    scopes: DASHBOARD_ROLE_SCOPES[DASHBOARD_MEMBER_ROLES.OWNER],
    domainId: null,
    mode: DASHBOARD_MODES.LIVE,
    twoFactor: true,
  },
})

const designed = async (world: DashboardDocsWorld): Promise<void> => {
  await runDashboardMethod(templatesUpdate, ownerOf(world), DASHBOARD_DOCS_DESIGNED)
  await runDashboardMethod(broadcastsUpdate, ownerOf(world), DASHBOARD_DOCS_DESIGNED_BROADCAST)
}

const importStarted = async (world: DashboardDocsWorld, done: boolean): Promise<void> => {
  await runDashboardMethod(importsCreate, ownerOf(world), importsCreate.sample)
  for (let tick = 0; done && tick < DASHBOARD_DOCS_IMPORT_TICKS; tick += 1) {
    await advanceImports(world.store, world.ports)
  }
}

export const docsWorldFor = async (
  name: string,
  turns: DashboardDocsAskTurn[] = DASHBOARD_DOCS_TURNS[name] ?? DASHBOARD_DOCS_ASK_TURNS,
): Promise<DashboardDocsWorld> => {
  const world = await docsWorld(turns)
  if (DASHBOARD_DOCS_FREE_PLAN_CALLS.includes(name)) await onFreePlan(world.store)
  if (DASHBOARD_DOCS_PAYING_CALLS.includes(name)) await paysForPro(world.store)
  if (DASHBOARD_DOCS_ALONE_CALLS.includes(name)) await aloneIn(world.store)
  if (DASHBOARD_DOCS_CODE_MAILED_CALLS.includes(name)) {
    await runDashboardMethod(accountEdit, ownerOf(world), accountEdit.sample)
  }
  if (DASHBOARD_DOCS_INVITED_CALLS.includes(name)) await invitedElsewhere(world.store)
  if (DASHBOARD_DOCS_OWN_SERVER_CALLS.includes(name)) await onOwnServer(world)
  if (DASHBOARD_DOCS_IMPORT_STARTED_CALLS.includes(name)) await importStarted(world, false)
  if (DASHBOARD_DOCS_IMPORT_DONE_CALLS.includes(name)) await importStarted(world, true)
  if (DASHBOARD_DOCS_DESIGNED_CALLS.includes(name)) await designed(world)
  if (DASHBOARD_DOCS_BACKFILL_CALLS.includes(name)) await withMembersAutomation(world.store)
  if (DASHBOARD_DOCS_DNS_LINKED_CALLS.includes(name)) {
    await runDashboardMethod(domainsVerify, ownerOf(world), domainsVerify.sample)
  }
  if (DASHBOARD_DOCS_DNS_RETURNS_HERE_CALLS.includes(name) && world.ports.dns) {
    world.ports.dns = { ...world.ports.dns, returnsHere: true }
  }
  return world
}

const preparedFor = (method: DashboardMethod): Promise<DashboardDocsWorld> =>
  docsWorldFor(method.name)

const ranWithKey = async (
  method: DashboardMethod,
  world: DashboardDocsWorld,
): Promise<DashboardDocsRun> => {
  const client = clientOf(world.key, world.through(false))
  let status: number = DASHBOARD_DOCS_HOOK_STATUS
  let body: unknown = null
  try {
    body = await called(client, method.name, method.sample)
  } catch (cause) {
    if (!(cause instanceof OpenSendError)) throw cause
    status = cause.status ?? 0
    body = { error: { code: cause.code, message: cause.message } }
  }
  const [first] = world.sent
  if (!first) throw new Error(`${DASHBOARD_DOCS_FAILED}: ${method.name}`)
  return { sent: first, status, body, signedIn: false }
}

export const docsRunOf = async (method: DashboardMethod): Promise<DashboardDocsRun> => {
  const tried = await ranWithKey(method, await preparedFor(method))
  if (tried.status !== DASHBOARD_ERROR_STATUS[DASHBOARD_ERROR_CODES.FORBIDDEN]) return tried
  const world = await preparedFor(method)
  const body: unknown = await runDashboardMethod(method, ownerOf(world), method.sample)
  return { sent: tried.sent, status: DASHBOARD_DOCS_HOOK_STATUS, body, signedIn: true }
}

export const docsHostedRunOf = async (method: DashboardMethod): Promise<DashboardDocsRun> => {
  const world = await docsWorld()
  await onOwnServer(world, DASHBOARD_DOCS_HOSTED_LIMITS)
  await onHostedPlan(world.store)
  world.ports.billing = null
  return ranWithKey(method, world)
}

export const docsEventRun = async (): Promise<DashboardDocsEventRun> => {
  const world = await docsWorld()
  const client = clientOf(world.key, world.through(false))
  const idOf = (made: unknown): string =>
    typeof made === 'object' && made !== null && 'id' in made ? String(made.id) : ''
  const later = await called(client, 'emails.send', {
    ...DASHBOARD_DOCS_LETTER,
    scheduledAt: DASHBOARD_DOCS_SCHEDULED_AT,
  })
  await called(client, 'emails.cancel', { id: idOf(later) })
  for (const happened of DASHBOARD_DOCS_PLATFORM_EVENTS) {
    const made = await called(client, 'emails.send', DASHBOARD_DOCS_LETTER)
    const row = await world.store.get(
      DASHBOARD_COLLECTIONS.EMAILS,
      DASHBOARD_DEMO_WORKSPACE_ID,
      idOf(made),
    )
    await world.event(happened.type, {
      emailId: row?.providerId ?? '',
      recipients: row?.to ?? [],
      tags: row?.tags ?? {},
      ...happened.data,
    })
  }
  await world.event(DASHBOARD_DOCS_ROUTED_EVENT, {
    ...DASHBOARD_DOCS_ROUTED,
    routedMessageId: 'rm_02',
  })
  const automation = idOf(await called(client, 'automations.create', DASHBOARD_DOCS_AUTOMATION))
  await called(client, 'automations.publish', { id: automation })
  await called(client, 'automations.enroll', { ...DASHBOARD_DOCS_ENROLLMENT, id: automation })
  const topic = idOf(await called(client, 'topics.create', DASHBOARD_DOCS_EVENT_TOPIC))
  await called(client, 'topics.update', { ...DASHBOARD_DOCS_EVENT_TOPIC_CHANGE, id: topic })
  const person = idOf(await called(client, 'contacts.create', DASHBOARD_DOCS_EVENT_CONTACT))
  await called(client, 'contacts.update', { ...DASHBOARD_DOCS_EVENT_CONTACT_CHANGE, id: person })
  await called(client, 'contacts.update', {
    id: person,
    topics: { [topic]: DASHBOARD_TOPIC_CHOICES.OPT_OUT },
  })
  await called(client, 'contacts.remove', { id: person })
  await called(client, 'topics.remove', { id: topic })
  const domain = idOf(await called(client, 'domains.create', DASHBOARD_DOCS_EVENT_DOMAIN))
  await called(client, 'domains.update', { ...DASHBOARD_DOCS_EVENT_DOMAIN_CHANGE, id: domain })
  await called(client, 'domains.remove', { id: domain })
  const entry = idOf(await called(client, 'suppressions.create', DASHBOARD_DOCS_EVENT_SUPPRESSION))
  await world.event(DASHBOARD_PLATFORM_EVENTS.SUPPRESSION_ADDED, DASHBOARD_DOCS_EVENT_SUPPRESSED)
  await called(client, 'suppressions.remove', { id: entry })
  for (const step of DASHBOARD_DOCS_INBOX_EVENT_STEPS) await called(client, step.call, step.input)
  const hook = await world.store.get(
    DASHBOARD_COLLECTIONS.WEBHOOKS,
    DASHBOARD_DEMO_WORKSPACE_ID,
    DASHBOARD_DOCS_WEBHOOK_ID,
  )
  return { posts: world.posts, secret: hook ? await webhookSecretOf(world.ports, hook) : '' }
}
