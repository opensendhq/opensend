import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  apiKeyCreatedView,
  apiKeyView,
  byId,
  dashboardId,
  dashboardName,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardApiKeyCreateInput,
  DashboardApiKeyEnrollInput,
  DashboardApiKeyListInput,
  DashboardApiKeyView,
  DashboardIdInput,
} from '#api/types/types/dashboard-views'
import type {
  DashboardApiKeyReach,
  DashboardApiKeyRow,
  DashboardContext,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import {
  DASHBOARD_FOREIGN_KEY,
  DASHBOARD_FOREIGN_KEY_PREFIX,
  DASHBOARD_KEY_HASH_FIELD,
  DASHBOARD_KEY_PERSON_FIELD,
  DASHBOARD_KEY_PREFIX,
  DASHBOARD_PREVIEW_TAIL,
} from '#api/constants/dashboard'
import { DASHBOARD_TEST_KEY_PREFIX } from '#api/constants/dashboard-sandbox'
import { resendKeyAccess } from '#api/lib/dashboard/source-resend'
import { isoOf, isoOrNull, pageOf, removedOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const apiKeyViewOf = (row: DashboardApiKeyRow): DashboardApiKeyView => ({
  object: DASHBOARD_OBJECTS.API_KEY,
  id: row.id,
  name: row.name,
  access: row.access,
  mode: row.mode,
  preview: row.preview,
  domainId: row.domainId,
  domain: row.domain,
  lastUsedAt: isoOrNull(row.lastUsedAt),
  createdAt: isoOf(row.createdAt),
})

export const apiKeyPreview = (token: string, prefix: string = DASHBOARD_KEY_PREFIX): string =>
  `${prefix}...${token.slice(-DASHBOARD_PREVIEW_TAIL)}`

export const expiredKeysRemoved = async (
  store: DashboardStore,
  workspaceId: string,
  now: number,
): Promise<boolean> => {
  const held = await store.rows(DASHBOARD_COLLECTIONS.API_KEYS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const over = held.filter((row) => typeof row.expiresAt === 'number' && row.expiresAt <= now)
  await store.removeMany(
    DASHBOARD_COLLECTIONS.API_KEYS,
    workspaceId,
    over.map((row) => row.id),
  )
  return over.length > 0
}

export const programKeysRemoved = async (
  store: DashboardStore,
  workspaceId: string,
  personId: string,
): Promise<void> => {
  const held = await store.rows(DASHBOARD_COLLECTIONS.API_KEYS, {
    workspaceId,
    filters: { [DASHBOARD_KEY_PERSON_FIELD]: personId },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  await store.removeMany(
    DASHBOARD_COLLECTIONS.API_KEYS,
    workspaceId,
    held.map((row) => row.id),
  )
}

const earliestOf = (first: number | null, second: number | null): number | null => {
  if (first === null) return second
  return second === null ? first : Math.min(first, second)
}

export const listApiKeys = async (context: DashboardContext, input: DashboardApiKeyListInput) => {
  const asked = () =>
    pageOf(
      context,
      DASHBOARD_COLLECTIONS.API_KEYS,
      input,
      { access: input.access, mode: input.mode },
      apiKeyViewOf,
    )
  const [page, changed] = await Promise.all([
    asked(),
    expiredKeysRemoved(context.store, context.actor.workspaceId, context.ports.now()),
  ])
  return changed ? asked() : page
}

const keyDomainOf = async (context: DashboardContext, input: DashboardApiKeyReach) => {
  if (!input.domainId) return null
  if (input.access !== DASHBOARD_KEY_ACCESS.SENDING) {
    throw refused(DASHBOARD_REFUSALS.KEY_DOMAIN_ACCESS)
  }
  const domain = await context.store.get(
    DASHBOARD_COLLECTIONS.DOMAINS,
    context.actor.workspaceId,
    input.domainId,
  )
  if (!domain) throw notFound(DASHBOARD_OBJECTS.DOMAIN, input.domainId)
  return domain
}

export const createApiKey = async (
  context: DashboardContext,
  input: DashboardApiKeyCreateInput,
  lifetimeMs: number | null = null,
  personId: string | null = null,
) => {
  const test = input.mode === DASHBOARD_MODES.TEST
  if (test && input.access !== DASHBOARD_KEY_ACCESS.SENDING) {
    throw refused(DASHBOARD_REFUSALS.KEY_TEST_ACCESS)
  }
  const domain = await keyDomainOf(context, input)
  const prefix = test ? DASHBOARD_TEST_KEY_PREFIX : DASHBOARD_KEY_PREFIX
  const token = context.ports.secret(prefix)
  const now = context.ports.now()
  const row = await context.store.put(DASHBOARD_COLLECTIONS.API_KEYS, {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.API_KEY),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    name: input.name,
    access: input.access,
    mode: input.mode,
    hash: await context.ports.hash(token),
    preview: apiKeyPreview(token, prefix),
    lastUsedAt: null,
    domainId: domain?.id ?? null,
    domain: domain?.name ?? null,
    expiresAt: earliestOf(
      lifetimeMs === null ? null : now + lifetimeMs,
      context.actor.expiresAt ?? null,
    ),
    ...(personId ? { personId } : {}),
  })
  return { ...apiKeyViewOf(row), token }
}

export const enrollApiKey = async (context: DashboardContext, input: DashboardApiKeyEnrollInput) => {
  const hash = await context.ports.hash(input.token)
  if (await context.store.find(DASHBOARD_COLLECTIONS.API_KEYS, DASHBOARD_KEY_HASH_FIELD, hash)) {
    throw refused(DASHBOARD_REFUSALS.KEY_ENROLLED)
  }
  const granted = await resendKeyAccess(context.ports, input.token)
  if (!granted) throw refused(DASHBOARD_REFUSALS.KEY_UNKNOWN)
  const access = input.access ?? granted
  if (access === DASHBOARD_KEY_ACCESS.FULL && granted !== DASHBOARD_KEY_ACCESS.FULL) {
    throw refused(DASHBOARD_REFUSALS.KEY_WIDER)
  }
  const domain = await keyDomainOf(context, { access, domainId: input.domainId })
  const now = context.ports.now()
  const row = await context.store.put(DASHBOARD_COLLECTIONS.API_KEYS, {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.API_KEY),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    name: input.name,
    access,
    mode: DASHBOARD_MODES.LIVE,
    hash,
    preview: apiKeyPreview(input.token, DASHBOARD_FOREIGN_KEY_PREFIX),
    lastUsedAt: null,
    domainId: domain?.id ?? null,
    domain: domain?.name ?? null,
    expiresAt: context.actor.expiresAt ?? null,
  })
  const held = await context.store.findMany(
    DASHBOARD_COLLECTIONS.API_KEYS,
    DASHBOARD_KEY_HASH_FIELD,
    hash,
  )
  if (held.length > 1) {
    await context.store.remove(DASHBOARD_COLLECTIONS.API_KEYS, row.workspaceId, row.id)
    throw refused(DASHBOARD_REFUSALS.KEY_ENROLLED)
  }
  return apiKeyViewOf(row)
}

export const removeApiKey = async (context: DashboardContext, input: DashboardIdInput) => {
  const removed = await context.store.remove(
    DASHBOARD_COLLECTIONS.API_KEYS,
    context.actor.workspaceId,
    input.id,
  )
  if (!removed) throw notFound(DASHBOARD_OBJECTS.API_KEY, input.id)
  return removedOf(DASHBOARD_OBJECTS.API_KEY, input.id)
}

export const apiKeyListInput = pageInput.extend({
  access: z
    .nativeEnum({ ...DASHBOARD_KEY_ACCESS })
    .optional()
    .describe('Only keys with this access: `full` or `sending`.'),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .optional()
    .describe('Only keys in this mode: `live` or `test`.'),
})

export const apiKeyCreateInput = z.object({
  name: dashboardName.describe('A name to recognise the key by, such as the app that uses it.'),
  access: z
    .nativeEnum({ ...DASHBOARD_KEY_ACCESS })
    .default(DASHBOARD_KEY_ACCESS.SENDING)
    .describe(
      'What the key may do: `full` for everything, `sending` for sending email and nothing else. Without it the key gets `sending`.',
    ),
  domainId: dashboardId
    .optional()
    .describe(
      'The id of the one domain the key may send from. Only for a key with `sending` access.',
    ),
  mode: z
    .nativeEnum({ ...DASHBOARD_MODES })
    .default(DASHBOARD_MODES.LIVE)
    .describe(
      '`live` for a key that sends real email. `test` for a key of the sandbox: every email it sends is simulated, reaches nobody and needs no verified domain. A test key always has `sending` access, and it may also read test emails with `emails.get` and `emails.list`. Without it the key is `live`.',
    ),
})

export const apiKeyEnrollInput = z.object({
  name: dashboardName.describe('A name to recognise the key by, such as the app that holds it.'),
  token: z
    .string()
    .trim()
    .regex(DASHBOARD_FOREIGN_KEY)
    .describe(
      'The key itself, as Resend gave it. It starts with `re_`. It is checked with Resend, kept as a hash and never shown again.',
    ),
  access: z
    .nativeEnum({ ...DASHBOARD_KEY_ACCESS })
    .optional()
    .describe(
      'What the key may do here: `full` or `sending`. Without it the key keeps what it may do at Resend. A key that only sends there cannot be given `full`.',
    ),
  domainId: dashboardId
    .optional()
    .describe(
      'The id of the one domain the key may send from. Only for a key with `sending` access.',
    ),
})

export const apiKeysCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.API_KEYS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create API key',
  description:
    'Creates an API key. The token is in this answer and is never shown again, so store it now. A key made with an expiring key expires with it. A key with sending access can be limited to one domain: it then sends from that domain only. With `mode: test` the key belongs to the sandbox: what it sends is simulated and reaches nobody.',
  ask: 'Create a sending-only key named Marketing site.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.API_KEYS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_API_KEYS },
  input: apiKeyCreateInput,
  output: apiKeyCreatedView,
  sample: { name: 'Marketing site', access: DASHBOARD_KEY_ACCESS.SENDING },
  run: createApiKey,
})

export const apiKeysEnroll = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.API_KEYS,
  call: DASHBOARD_CALLS.ENROLL,
  title: 'Enroll existing API key',
  description:
    'Makes a key you already use at Resend work here, so a program that holds it only needs a new address. The key is checked with Resend, kept as a hash like any other key, and gets the access it has there unless you narrow it. A key is enrolled in one workspace at a time: enrolling it again, here or in another workspace, answers `key_enrolled`.',
  ask: 'Keep our Resend key for the billing service working here.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.API_KEYS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_API_KEY_ENROLL },
  input: apiKeyEnrollInput,
  output: apiKeyView,
  sample: { name: 'Billing service', token: 're_full_access_sample_key' },
  run: enrollApiKey,
})

export const apiKeysList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.API_KEYS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List API keys',
  description: 'The API keys of the workspace, with what each may do and when it was last used.',
  ask: 'Which keys have full access?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.API_KEYS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_API_KEYS },
  input: apiKeyListInput,
  output: listOf(apiKeyView),
  sample: { access: DASHBOARD_KEY_ACCESS.FULL },
  run: listApiKeys,
})

export const apiKeysRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.API_KEYS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Revoke API key',
  description: 'Revokes an API key at once. Requests that use it are refused from then on.',
  ask: 'Revoke key_03.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.API_KEYS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_API_KEY },
  input: byId,
  output: removedView,
  sample: { id: 'key_03' },
  run: removeApiKey,
})
