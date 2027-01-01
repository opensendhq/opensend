import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_KEY_REQUESTS_BUSY,
  DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS,
  DASHBOARD_RETRY_AFTER_HEADER,
} from '#api/constants/dashboard-key-requests'
import {
  DASHBOARD_ALLOW_HEADER,
  DASHBOARD_CHALLENGE_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_CORS_EXPOSED,
  DASHBOARD_CORS_HEADERS,
  DASHBOARD_CORS_MAX_AGE_S,
  DASHBOARD_HEALTH_OK,
  DASHBOARD_ID_LENGTH,
  DASHBOARD_JSON_TYPE,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_LOG_PATH_MAX,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_MCP_BATCH_MAX,
  DASHBOARD_MCP_BATCH_REFUSED,
  DASHBOARD_MCP_BATCH_TOO_LONG,
  DASHBOARD_MCP_BATCH_VERSIONS,
  DASHBOARD_MCP_QUIET_STATUSES,
  DASHBOARD_MCP_VERSION_HEADER,
  DASHBOARD_MCP_VERSIONS,
  DASHBOARD_OPENAPI_HEADERS,
  DASHBOARD_ORIGIN_HEADER,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_REQUEST_ID_SHAPE,
  DASHBOARD_SAFE_METHODS,
  DASHBOARD_SIGN_IN_OFF,
  DASHBOARD_USAGE_FIELD,
  DASHBOARD_USER_AGENT_HEADER,
  DASHBOARD_USER_AGENT_MAX,
  DASHBOARD_UUID_DASH,
  DASHBOARD_WORKSPACE_HEADER,
} from '#api/constants/dashboard'
import {
  DASHBOARD_AUTH_HTTP_METHODS,
  DASHBOARD_INVITATION_TOKEN_PARAM,
} from '#api/constants/dashboard-auth'
import { CLOUDFLARE_EMAIL_MAIL_MAX_BYTES } from '#api/constants/cloudflare-email'
import {
  DASHBOARD_PLATFORM_MAX_BYTES,
  DASHBOARD_PLATFORM_OUTCOME_STATUS,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_PLATFORM_OUTCOMES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { OPENAI_DOMAIN_PROOF } from '#api/constants/openai-domain'
import { SECURITY_TXT_TYPE, securityTxt } from '#api/constants/security-txt'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { billingReadingOf } from '#api/lib/dashboard/billing-events'
import { cardNoticed, refundNoticed } from '#api/lib/dashboard/billing-notices'
import { dashboardWebOrigins } from '#api/lib/dashboard/auth'
import { DASHBOARD_TWO_FACTOR_CHECKS } from '#api/constants/dashboard-two-factor'
import {
  dashboardErrorBody,
  dashboardErrorOf,
  invalidInput,
  keyRefusalOf,
  refused,
  routeMissing,
  unauthorized,
} from '#api/lib/dashboard/errors'
import { settleBillingChange } from '#api/lib/dashboard/workspace-orders'
import { dashboardBearerOf, resolveDashboardActor } from '#api/lib/dashboard/identity'
import { contextNow, liveActorOf } from '#api/lib/dashboard/live-actor'
import { DASHBOARD_RESET_TOKEN_PARAM } from '#api/constants/dashboard-host'
import {
  askPasswordReset,
  completePasswordReset,
  resetAskInput,
  resetDetails,
  resetInput,
} from '#api/lib/dashboard/password-reset'
import { completeSetup, setupInput, setupState } from '#api/lib/dashboard/setup'
import { supportInput, supportOptions, supportSend } from '#api/lib/dashboard/support'
import { fileResponse } from '#api/lib/dashboard/images'
import {
  inboundDownloadResponse,
  inboundInlineResponse,
} from '#api/lib/dashboard/inbound-files'
import {
  acceptInvitation,
  invitationDetails,
  invitationInput,
} from '#api/lib/dashboard/invitation'
import { logDetailsOf, logOutcomeOf, logToolDetailsOf } from '#api/lib/dashboard/logs'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { chatgptToolMethods } from '#api/lib/dashboard/chatgpt-tools'
import {
  receiveOpenEmailEvents,
  receiveOpenEmailMail,
} from '#api/lib/dashboard/open-email-events'
import type { CloudflareRelayAnswer } from '#api/types/interfaces/cloudflare-email'
import type { CloudflareRelayReceiver } from '#api/types/types/cloudflare-email'
import type { OpenEmailReceiver } from '#api/types/types/open-email'
import { bytesWithin } from '#api/lib/dashboard/bytes-within'
import { receiveCloudflareEvents } from '#api/lib/dashboard/cloudflare-email-events'
import { receiveCloudflareMail } from '#api/lib/dashboard/cloudflare-email-mail'
import { receivePlatformEvent } from '#api/lib/dashboard/platform-events'
import { receiveSystemMailEvent } from '#api/lib/dashboard/system-mail-log'
import { tellerFrom } from '#api/lib/dashboard/teller'
import { clickedResponse, openedResponse } from '#api/lib/dashboard/tracked-hits'
import {
  unsubscribeAnswered,
  unsubscribeGonePage,
  unsubscribePageFor,
  unsubscribeTarget,
} from '#api/lib/dashboard/unsubscribe'
import {
  dashboardRpcAnswers,
  dashboardRpcBatchFault,
  dashboardRpcParseFault,
  dashboardRpcVersionFault,
} from '#api/lib/dashboard/mcp'
import { dashboardMethods, dashboardToolMethods } from '#api/lib/dashboard/methods'
import { openApiText } from '#api/lib/dashboard/openapi-text'
import { createLog } from '#api/lib/log'
import { dashboardResendDialect } from '#api/lib/dashboard/resend-dialect'
import { dashboardResendRoutes } from '#api/routes/dashboard/resend'
import { dashboardRestRoutes } from '#api/routes/dashboard/rest'
import { dashboardRouter } from '#api/trpc/dashboard/index'
import type {
  DashboardActor,
  DashboardAuth,
  DashboardContext,
  DashboardGroupSlots,
  DashboardMethod,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardTrackedDeps } from '#api/types/interfaces/dashboard-tracking'
import type { DashboardHonoEnv } from '#api/types/types/dashboard'
import { securityHeaders } from '#api/lib/dashboard/security-headers'
import type {
  DashboardHttpMethod,
  DashboardPlatformOutcome,
} from '#api/types/types/dashboard-sets'
import { trpcServer } from '@hono/trpc-server'
import { Hono, type Context, type MiddlewareHandler } from 'hono'
import {
  DASHBOARD_OAUTH_BAD_REQUEST,
  DASHBOARD_OAUTH_CACHE_HEADER,
  DASHBOARD_OAUTH_CORS_HEADERS,
  DASHBOARD_OAUTH_CORS_METHODS,
  DASHBOARD_OAUTH_CORS_ORIGIN,
  DASHBOARD_OAUTH_ERRORS,
  DASHBOARD_OAUTH_NO_STORE,
  DASHBOARD_OAUTH_PARAMS,
} from '#api/constants/dashboard-oauth'
import {
  authorizeOauth,
  decideOauth,
  exchangeOauthCode,
  oauthChallenge,
  oauthFailure,
  oauthIssuerOf,
  oauthRequestView,
  oauthResourceMetadata,
  oauthServerMetadata,
  registerOauthClient,
} from '#api/lib/dashboard/oauth'
import { recordVisit, visitBodyOf, visitInput } from '#api/lib/dashboard/visits'
import { activityBodyOf, activityInput, recordActivity } from '#api/lib/dashboard/activity'
import { activityWayOf } from '#api/lib/dashboard/activity-record'
import { apiRobots } from '#api/lib/dashboard/api-robots'
import { ROBOTS_TYPE } from '#api/constants/robots'
import { apiRouteOf, isMcpPath } from '#api/lib/dashboard/mcp-route'
import {
  billingBody,
  knownBody,
  platformBody,
  refusedKeyBody,
  strangerBody,
} from '#api/lib/dashboard/request-size'
import { textRefusalOf, textSettled } from '#api/lib/dashboard/text-room'
import { cors } from 'hono/cors'

const log = createLog(DASHBOARD_LOG_SCOPE)

const dashboardCors: MiddlewareHandler<DashboardHonoEnv> = cors({
  origin: (origin, c: Context<DashboardHonoEnv>) =>
    origin && dashboardWebOrigins(c.env).includes(origin) ? origin : null,
  credentials: true,
  allowHeaders: DASHBOARD_CORS_HEADERS,
  exposeHeaders: DASHBOARD_CORS_EXPOSED,
  maxAge: DASHBOARD_CORS_MAX_AGE_S,
})

const oauthCors: MiddlewareHandler<DashboardHonoEnv> = cors({
  origin: DASHBOARD_OAUTH_CORS_ORIGIN,
  allowMethods: DASHBOARD_OAUTH_CORS_METHODS,
  allowHeaders: DASHBOARD_OAUTH_CORS_HEADERS,
  maxAge: DASHBOARD_CORS_MAX_AGE_S,
})

const portsOf = (slots: DashboardGroupSlots, c: Context<DashboardHonoEnv>): DashboardPorts =>
  slots.ports(c.env, slots.store(c.env))

const issuerOf = (slots: DashboardGroupSlots, c: Context<DashboardHonoEnv>): string =>
  oauthIssuerOf(portsOf(slots, c), c.req.url)

const formOf = async (request: Request): Promise<URLSearchParams> => {
  if (!(request.headers.get(DASHBOARD_CONTENT_TYPE_HEADER) ?? '').includes(DASHBOARD_JSON_TYPE)) {
    return new URLSearchParams(await request.text())
  }
  const body: unknown = await request.json().catch(() => null)
  const fields = typeof body === 'object' && body !== null ? Object.entries(body) : []
  return new URLSearchParams(
    fields.flatMap(([name, value]) => (typeof value === 'string' ? [[name, value]] : [])),
  )
}

const authOf = (slots: DashboardGroupSlots, c: Context<DashboardHonoEnv>): DashboardAuth | null => {
  const store = slots.store(c.env)
  const ports = slots.ports(c.env, store)
  return slots.auth(c.env, store, ports)
}

const platformEvent = async (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
): Promise<DashboardPlatformOutcome> => {
  const payload = await c.req.text()
  const store = slots.store(c.env)
  const ports = { ...slots.ports(c.env, store), webhooksAfter: deferOf(c) }
  const outcome = await receivePlatformEvent(
    { workspaceId: c.req.param('workspaceId') ?? '', payload, headers: c.req.raw.headers },
    { store, ports, platform: slots.platform(c.env, store) },
  )
  await textSettled(store, ports.now())
  return outcome
}

const systemMailEvent = async (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
): Promise<DashboardPlatformOutcome> => {
  const payload = await c.req.text()
  const store = slots.store(c.env)
  return receiveSystemMailEvent(
    { payload, headers: c.req.raw.headers },
    { store, env: c.env, now: slots.ports(c.env, store).now },
  )
}

const billingEvent = async (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
): Promise<Response> => {
  const raw = await c.req.text()
  const store = slots.store(c.env)
  const ports = slots.ports(c.env, store)
  if (!ports.billing) return c.json({ outcome: DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED }, 401)
  const reading = await billingReadingOf(store, ports, ports.billing, raw, c.req.raw.headers)
  if (!reading) {
    const outcome = DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
    return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
  }
  if (!reading.verified) return c.json({ outcome: DASHBOARD_PLATFORM_OUTCOMES.UNVERIFIED }, 401)
  const { change, refund, card } = reading
  const settled = change ? await settleBillingChange(store, ports, change) : false
  const applied = refund ? await refundNoticed(store, ports, refund) : settled
  if (card) await cardNoticed(store, ports, card)
  await reading.tend?.()
  return c.json({
    outcome: applied ? DASHBOARD_PLATFORM_OUTCOMES.ACCEPTED : DASHBOARD_PLATFORM_OUTCOMES.IGNORED,
  })
}

const openEmailPost = async (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
  receive: OpenEmailReceiver,
): Promise<DashboardPlatformOutcome> => {
  const payload = await c.req.text()
  const store = slots.store(c.env)
  return receive(
    { workspaceId: c.req.param('workspaceId') ?? '', payload, headers: c.req.raw.headers },
    {
      store,
      ports: { ...slots.ports(c.env, store), webhooksAfter: deferOf(c) },
      openEmail: slots.openEmail?.(c.env, store) ?? null,
    },
  )
}

const cloudflarePost = async (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
  receive: CloudflareRelayReceiver,
  most: number,
): Promise<CloudflareRelayAnswer> => {
  const store = slots.store(c.env)
  const { headers, body } = c.req.raw
  return receive(
    {
      headers,
      read: async () => (body ? bytesWithin(body, most) : new Uint8Array()),
    },
    {
      store,
      ports: { ...slots.ports(c.env, store), webhooksAfter: deferOf(c) },
      cloudflare: slots.cloudflare?.(c.env, store) ?? null,
    },
  )
}

const requestIdOf = (c: Context<DashboardHonoEnv>): string => {
  const given = c.req.header(DASHBOARD_REQUEST_ID_HEADER) ?? ''
  if (DASHBOARD_REQUEST_ID_SHAPE.test(given)) return given
  return `${DASHBOARD_ID_PREFIXES.REQUEST}_${crypto
    .randomUUID()
    .replace(DASHBOARD_UUID_DASH, '')
    .slice(0, DASHBOARD_ID_LENGTH)}`
}

const deferOf = (c: Context<DashboardHonoEnv>): DashboardContext['defer'] => {
  try {
    const held = c.executionCtx
    return (work) => held.waitUntil(work)
  } catch {
    return undefined
  }
}

const trackedDepsOf = (
  slots: DashboardGroupSlots,
  c: Context<DashboardHonoEnv>,
): DashboardTrackedDeps => {
  const store = slots.store(c.env)
  const defer = deferOf(c)
  return { store, ports: { ...slots.ports(c.env, store), webhooksAfter: defer }, defer }
}

const methodOf = (value: string): DashboardHttpMethod | null =>
  valuesOf(DASHBOARD_HTTP_METHODS).find((method) => method === value) ?? null

const loggedPathOf = (path: string): string =>
  isMcpPath(path)
    ? API_PATHS.DASHBOARD_MCP
    : path.slice(API_PATHS.DASHBOARD.length).slice(0, DASHBOARD_LOG_PATH_MAX)

const requestLogOf = async (
  c: Context<DashboardHonoEnv>,
  actor: DashboardActor,
  store: DashboardStore,
  ports: DashboardPorts,
  started: number,
): Promise<(() => Promise<void>) | null> => {
  const method = methodOf(c.req.method)
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.KEY || !method) return null
  const chatter =
    isMcpPath(c.req.path) && DASHBOARD_MCP_QUIET_STATUSES.includes(c.res.status)
  if (chatter) return null
  const now = ports.now()
  const entries =
    isMcpPath(c.req.path)
      ? await logToolDetailsOf(
          await c.req.json().catch(() => undefined),
          c.res,
          (tool) =>
            dashboardToolMethods().some(
              (entry) =>
                dashboardToolName(entry) === tool && entry.effect !== DASHBOARD_EFFECTS.READ,
            ),
        )
      : [await logDetailsOf(c.res, method)]
  const logged = {
    workspaceId: actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    method,
    path: loggedPathOf(c.req.path),
    status: c.res.status,
    outcome: logOutcomeOf(c.res.status),
    durationMs: now - started,
    keyId: actor.keyId,
    mode: actor.mode,
    userAgent: (c.req.header(DASHBOARD_USER_AGENT_HEADER) ?? '').slice(0, DASHBOARD_USER_AGENT_MAX),
    requestId: c.get('requestId') ?? '',
  }
  const kept = (textRefusalOf(store, actor) ? [] : entries).map((details) => ({
    id: ports.id(DASHBOARD_ID_PREFIXES.LOG),
    ...logged,
    ...details,
  }))
  return async () => {
    await Promise.all([
      store.putMany(DASHBOARD_COLLECTIONS.LOGS, kept),
      store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, actor.workspaceId, actor.workspaceId, {
        at: now,
        add: { [`${DASHBOARD_USAGE_FIELD}.${DASHBOARD_LIMIT_IDS.REQUESTS}`]: entries.length },
      }),
    ])
  }
}

const requestScope =
  (slots: DashboardGroupSlots): MiddlewareHandler<DashboardHonoEnv> =>
  async (c, next) => {
    const requestId = requestIdOf(c)
    c.set('requestId', requestId)
    c.header(DASHBOARD_REQUEST_ID_HEADER, requestId)
    const store = slots.store(c.env)
    const ports = slots.ports(c.env, store)
    const auth = slots.auth(c.env, store, ports)
    const request = c.req.raw
    const defer = deferOf(c)
    const identify = () => resolveDashboardActor(request, c.env, store, ports, auth, defer)
    const identifiedAt = ports.now()
    const actor = await identify()
    const settled = async (): Promise<void> => {
      if (actor && typeof actor.textLeft !== 'number') store.growth.take(actor.workspaceId)
      await textSettled(store, ports.now())
    }
    if (
      actor?.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
      !DASHBOARD_SAFE_METHODS.includes(c.req.method) &&
      !dashboardWebOrigins(c.env).includes(c.req.header(DASHBOARD_ORIGIN_HEADER) ?? '')
    ) {
      throw refused(DASHBOARD_REFUSALS.ORIGIN_REFUSED)
    }
    c.set('actor', actor)
    c.set(
      'context',
      actor
        ? {
            actor,
            live: liveActorOf(ports.now, identifiedAt, actor, identify),
            store,
            ports,
            people: auth,
            defer: defer && ((work) => defer(work.finally(settled))),
            request,
            via: activityWayOf(c.req.path),
          }
        : null,
    )
    const started = ports.now()
    const keyRefused = !actor && dashboardBearerOf(c.req.raw) !== null
    await (actor ? knownBody : keyRefused ? refusedKeyBody : strangerBody)(c, next)
    const logged = actor ? await requestLogOf(c, actor, store, ports, started) : null
    if (actor?.kind === DASHBOARD_ACTOR_KINDS.SESSION) {
      c.header(DASHBOARD_WORKSPACE_HEADER, actor.workspaceId)
    }
    await afterwards(defer, 'request_logged', async () => {
      try {
        await logged?.()
      } finally {
        await settled()
      }
    })
  }

const mcpAnswer = async (
  c: Context<DashboardHonoEnv>,
  methods: readonly DashboardMethod[],
): Promise<Response> => {
  const context = c.get('context')
  if (!context) throw unauthorized()
  const version = c.req.header(DASHBOARD_MCP_VERSION_HEADER)
  if (version !== undefined && !DASHBOARD_MCP_VERSIONS.includes(version)) {
    return c.json(dashboardRpcVersionFault(version), 400)
  }
  const payload: unknown = await c.req.json().catch(() => undefined)
  if (payload === undefined) return c.json(dashboardRpcParseFault(), 400)
  if (Array.isArray(payload)) {
    const batching = version === undefined || DASHBOARD_MCP_BATCH_VERSIONS.includes(version)
    if (!batching) return c.json(dashboardRpcBatchFault(DASHBOARD_MCP_BATCH_REFUSED), 400)
    if (payload.length > DASHBOARD_MCP_BATCH_MAX) {
      return c.json(dashboardRpcBatchFault(DASHBOARD_MCP_BATCH_TOO_LONG), 400)
    }
  }
  const answers = await dashboardRpcAnswers(methods, context, payload)
  if (answers.length === 0) return c.body(null, 202)
  return c.json(Array.isArray(payload) ? answers : answers[0])
}

const mcpPostOnly = (c: Context<DashboardHonoEnv>): Response => {
  c.header(DASHBOARD_ALLOW_HEADER, DASHBOARD_HTTP_METHODS.POST)
  return c.body(null, 405)
}

export const dashboardGroupApp = (slots: DashboardGroupSlots) =>
  new Hono<DashboardHonoEnv>({ getPath: apiRouteOf })
    .use(API_PATHS.OAUTH_SERVER_METADATA, oauthCors)
    .use(API_PATHS.OAUTH_RESOURCE_METADATA, oauthCors)
    .use(API_PATHS.OAUTH_RESOURCE_METADATA_MCP, oauthCors)
    .use(API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT, oauthCors)
    .use(API_PATHS.DASHBOARD_OAUTH_REGISTER, oauthCors)
    .use(API_PATHS.DASHBOARD_OAUTH_TOKEN, oauthCors)
    .use('*', dashboardCors)
    .use('*', securityHeaders)
    .get(API_PATHS.DASHBOARD_HEALTH, (c) => c.json({ status: DASHBOARD_HEALTH_OK }))
    .get(API_PATHS.SECURITY_TXT, (c) => {
      const ports = portsOf(slots, c)
      if (ports.selfHosted) return c.body(null, 404)
      const canonical = ports.apiUrl ? `${ports.apiUrl}${API_PATHS.SECURITY_TXT}` : null
      return c.body(securityTxt(canonical), 200, { 'content-type': SECURITY_TXT_TYPE })
    })
    .get(API_PATHS.ROBOTS, (c) =>
      c.body(apiRobots(dashboardMethods()), 200, { 'content-type': ROBOTS_TYPE }),
    )
    .get(API_PATHS.MCP_FAVICON, (c) => {
      const { siteUrl } = portsOf(slots, c)
      return siteUrl ? c.redirect(`${siteUrl}${APP_PATHS.FAVICON}`) : c.body(null, 404)
    })
    .get(API_PATHS.OAUTH_SERVER_METADATA, (c) =>
      c.json(oauthServerMetadata(issuerOf(slots, c), portsOf(slots, c).siteUrl)),
    )
    .get(API_PATHS.OAUTH_RESOURCE_METADATA, (c) =>
      c.json(oauthResourceMetadata(issuerOf(slots, c), '')),
    )
    .get(API_PATHS.OAUTH_RESOURCE_METADATA_MCP, (c) =>
      c.json(oauthResourceMetadata(issuerOf(slots, c), API_PATHS.DASHBOARD_MCP)),
    )
    .get(API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT, (c) =>
      c.json(oauthResourceMetadata(issuerOf(slots, c), API_PATHS.DASHBOARD_MCP_CHATGPT)),
    )
    .get(API_PATHS.OPENAI_DOMAIN_PROOF, (c) =>
      OPENAI_DOMAIN_PROOF ? c.text(OPENAI_DOMAIN_PROOF) : c.body(null, 404),
    )
    .post(API_PATHS.DASHBOARD_OAUTH_REGISTER, strangerBody, async (c) => {
      const body: unknown = await c.req.json().catch(() => null)
      const answer = await registerOauthClient(portsOf(slots, c), body)
      return c.json(answer.body, answer.status as never)
    })
    .get(API_PATHS.DASHBOARD_OAUTH_AUTHORIZE, async (c) => {
      const answer = await authorizeOauth(portsOf(slots, c), new URL(c.req.url).searchParams)
      return answer.location ? c.redirect(answer.location) : c.json(answer.failure, 400)
    })
    .post(API_PATHS.DASHBOARD_OAUTH_TOKEN, strangerBody, async (c) => {
      const store = slots.store(c.env)
      const form = await formOf(c.req.raw)
      const answer = await exchangeOauthCode(store, slots.ports(c.env, store), form)
      c.header(DASHBOARD_OAUTH_CACHE_HEADER, DASHBOARD_OAUTH_NO_STORE)
      return c.json(answer.body, answer.status as never)
    })
    .get(API_PATHS.DASHBOARD_OPENAPI, (c) =>
      c.body(openApiText(portsOf(slots, c).siteUrl), 200, DASHBOARD_OPENAPI_HEADERS),
    )
    .get(API_PATHS.DASHBOARD_SIGN_IN_OPTIONS, async (c) =>
      c.json((await authOf(slots, c)?.options(c.req.raw)) ?? DASHBOARD_SIGN_IN_OFF),
    )
    .get(API_PATHS.DASHBOARD_SUPPORT, (c) => {
      const store = slots.store(c.env)
      return c.json(supportOptions(slots.ports(c.env, store)))
    })
    .post(API_PATHS.DASHBOARD_SUPPORT, strangerBody, async (c) => {
      if (!dashboardWebOrigins(c.env).includes(c.req.header(DASHBOARD_ORIGIN_HEADER) ?? '')) {
        throw refused(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
      }
      const input = supportInput.safeParse(await c.req.json().catch(() => null))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      return c.json(await supportSend(store, slots.ports(c.env, store), input.data, c.req.raw))
    })
    .post(API_PATHS.DASHBOARD_VISITS, strangerBody, async (c) => {
      if (!dashboardWebOrigins(c.env).includes(c.req.header(DASHBOARD_ORIGIN_HEADER) ?? '')) {
        throw refused(DASHBOARD_REFUSALS.ORIGIN_REFUSED)
      }
      const input = visitInput.safeParse(visitBodyOf(await c.req.text()))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const work = recordVisit(store, ports, slots.auth(c.env, store, ports), c.req.raw, input.data)
      const defer = deferOf(c)
      if (defer) defer(work)
      else await work
      return c.body(null, 204)
    })
    .post(API_PATHS.DASHBOARD_ACTIVITY, strangerBody, async (c) => {
      if (!dashboardWebOrigins(c.env).includes(c.req.header(DASHBOARD_ORIGIN_HEADER) ?? '')) {
        throw refused(DASHBOARD_REFUSALS.ORIGIN_REFUSED)
      }
      const input = activityInput.safeParse(activityBodyOf(await c.req.text()))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const work = recordActivity(store, ports, slots.auth(c.env, store, ports), c.req.raw, input.data)
      const defer = deferOf(c)
      if (defer) defer(work)
      else await work
      return c.body(null, 204)
    })
    .get(API_PATHS.DASHBOARD_SIGN_IN_DEV_CODE, (c) => {
      const code = authOf(slots, c)?.devCodeFor(c.req.raw, c.req.query('email') ?? '')
      return code ? c.json({ code }) : c.json({ code: null }, 404)
    })
    .get(API_PATHS.DASHBOARD_SIGN_IN_INVITATION, async (c) => {
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await invitationDetails(
        store,
        ports,
        slots.auth(c.env, store, ports),
        c.req.query(DASHBOARD_INVITATION_TOKEN_PARAM) ?? '',
      )
      return c.json(answer.body, answer.status as never)
    })
    .post(API_PATHS.DASHBOARD_SIGN_IN_INVITATION, strangerBody, async (c) => {
      const input = invitationInput.safeParse(await c.req.json().catch(() => null))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await acceptInvitation(
        store,
        ports,
        slots.auth(c.env, store, ports),
        input.data,
      )
      return c.json(answer.body, answer.status as never)
    })
    .get(API_PATHS.DASHBOARD_SIGN_IN_SETUP, async (c) => {
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      return c.json(await setupState(store, ports, slots.auth(c.env, store, ports)))
    })
    .post(API_PATHS.DASHBOARD_SIGN_IN_SETUP, strangerBody, async (c) => {
      const input = setupInput.safeParse(await c.req.json().catch(() => null))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await completeSetup(
        store,
        ports,
        slots.auth(c.env, store, ports),
        input.data,
        c.req.raw,
      )
      return c.json(answer.body, answer.status as never)
    })
    .get(API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET, async (c) => {
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await resetDetails(
        ports,
        slots.auth(c.env, store, ports),
        c.req.query(DASHBOARD_RESET_TOKEN_PARAM) ?? '',
      )
      return c.json(answer.body, answer.status as never)
    })
    .post(API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET, strangerBody, async (c) => {
      const input = resetAskInput.safeParse(await c.req.json().catch(() => null))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await askPasswordReset(
        store,
        ports,
        slots.auth(c.env, store, ports),
        input.data,
        c.req.raw,
        deferOf(c),
      )
      return c.json(answer.body, answer.status as never)
    })
    .patch(API_PATHS.DASHBOARD_SIGN_IN_PASSWORD_RESET, strangerBody, async (c) => {
      const input = resetInput.safeParse(await c.req.json().catch(() => null))
      if (!input.success) throw invalidInput(input.error)
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const answer = await completePasswordReset(
        ports,
        slots.auth(c.env, store, ports),
        input.data,
      )
      return c.json(answer.body, answer.status as never)
    })
    .on(DASHBOARD_AUTH_HTTP_METHODS, API_PATHS.DASHBOARD_AUTH_ALL, strangerBody, (c) => {
      const auth = authOf(slots, c)
      if (!auth) throw refused(DASHBOARD_REFUSALS.SIGN_IN_OFF)
      return auth.handle(c.req.raw)
    })
    .post(API_PATHS.DASHBOARD_PLATFORM_EVENTS, platformBody, async (c) => {
      const outcome = await platformEvent(slots, c)
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_WORKSPACE, platformBody, async (c) => {
      const outcome = await openEmailPost(slots, c, receiveOpenEmailEvents)
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_OPEN_EMAIL_MAIL, platformBody, async (c) => {
      const outcome = await openEmailPost(slots, c, receiveOpenEmailMail)
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_CLOUDFLARE, async (c) => {
      const answer = await cloudflarePost(
        slots,
        c,
        receiveCloudflareEvents,
        DASHBOARD_PLATFORM_MAX_BYTES,
      )
      return c.json(answer, DASHBOARD_PLATFORM_OUTCOME_STATUS[answer.outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_CLOUDFLARE_MAIL, async (c) => {
      const answer = await cloudflarePost(
        slots,
        c,
        receiveCloudflareMail,
        CLOUDFLARE_EMAIL_MAIL_MAX_BYTES,
      )
      return c.json(answer, DASHBOARD_PLATFORM_OUTCOME_STATUS[answer.outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_STRIPE, billingBody, (c) => billingEvent(slots, c))
    .post(API_PATHS.DASHBOARD_HOOK_NEXTMAIL, platformBody, async (c) => {
      const outcome = await systemMailEvent(slots, c)
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    })
    .post(API_PATHS.DASHBOARD_HOOK_NEXTMAIL_WORKSPACE, platformBody, async (c) => {
      const outcome = await platformEvent(slots, c)
      return c.json({ outcome }, DASHBOARD_PLATFORM_OUTCOME_STATUS[outcome])
    })
    .get(API_PATHS.DASHBOARD_UNSUBSCRIBE, async (c) => {
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const target = await unsubscribeTarget(store, ports, c.req.param('token'))
      return c.html(
        target ? await unsubscribePageFor(store, ports, target) : unsubscribeGonePage(),
        target ? 200 : 404,
      )
    })
    .post(API_PATHS.DASHBOARD_UNSUBSCRIBE, strangerBody, async (c) => {
      const store = slots.store(c.env)
      const ports = slots.ports(c.env, store)
      const target = await unsubscribeTarget(store, ports, c.req.param('token'))
      if (!target) return c.html(unsubscribeGonePage(), 404)
      const form: Record<string, unknown> = await c.req
        .parseBody({ all: true })
        .catch((): Record<string, unknown> => ({}))
      const teller = tellerFrom(store, ports, deferOf(c))
      return c.html(await unsubscribeAnswered(teller, target, form))
    })
    .get(API_PATHS.DASHBOARD_TRACKED_OPEN, (c) =>
      openedResponse(trackedDepsOf(slots, c), c.req.raw, c.req.param('token')),
    )
    .get(API_PATHS.DASHBOARD_TRACKED_LINK, (c) =>
      clickedResponse(trackedDepsOf(slots, c), c.req.raw, c.req.param('token')),
    )
    .get(API_PATHS.DASHBOARD_FILE, (c) => {
      const store = slots.store(c.env)
      return fileResponse(slots.ports(c.env, store), c.req.param('key'), deferOf(c))
    })
    .get(API_PATHS.DASHBOARD_DOWNLOAD, (c) => {
      const store = slots.store(c.env)
      return inboundDownloadResponse(store, slots.ports(c.env, store), c.req.param('token'))
    })
    .get(API_PATHS.DASHBOARD_INLINE, (c) => {
      const store = slots.store(c.env)
      return inboundInlineResponse(store, slots.ports(c.env, store), c.req.param('token'))
    })
    .use(API_PATHS.DASHBOARD_ALL, requestScope(slots))
    .use(API_PATHS.DASHBOARD_MCP, requestScope(slots))
    .post(API_PATHS.DASHBOARD_MCP, (c) => mcpAnswer(c, dashboardToolMethods()))
    .all(API_PATHS.DASHBOARD_MCP, mcpPostOnly)
    .use(API_PATHS.DASHBOARD_MCP_CHATGPT, requestScope(slots))
    .post(API_PATHS.DASHBOARD_MCP_CHATGPT, (c) => mcpAnswer(c, chatgptToolMethods()))
    .all(API_PATHS.DASHBOARD_MCP_CHATGPT, mcpPostOnly)
    .get(API_PATHS.DASHBOARD_OAUTH_REQUEST, async (c) => {
      const view = await oauthRequestView(
        portsOf(slots, c),
        c.req.query(DASHBOARD_OAUTH_PARAMS.REQUEST) ?? '',
        c.get('context'),
      )
      return view
        ? c.json(view)
        : c.json(oauthFailure(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_REQUEST), 400)
    })
    .post(API_PATHS.DASHBOARD_OAUTH_DECISION, async (c) => {
      const body: unknown = await c.req.json().catch(() => null)
      const auth = authOf(slots, c)
      const context = c.get('context')
      const answer = await decideOauth(context && (await contextNow(context)), body, (person, code) =>
        auth
          ? auth.twoFactorCheck(person, code, c.req.raw)
          : Promise.resolve(DASHBOARD_TWO_FACTOR_CHECKS.WRONG),
      )
      return c.json(answer.body, answer.status as never)
    })
    .use(
      API_PATHS.DASHBOARD_TRPC_ALL,
      trpcServer({
        endpoint: API_PATHS.DASHBOARD_TRPC,
        router: dashboardRouter,
        createContext: (_, c) => ({
          actor: c.get('actor'),
          context: c.get('context'),
          keySent: dashboardBearerOf(c.req.raw) !== null,
        }),
        allowMethodOverride: true,
        onError: ({ error }) => {
          if (error.code === 'INTERNAL_SERVER_ERROR') log.error('procedure_failed', { error })
        },
      }),
    )
    .route(API_PATHS.DASHBOARD_RESEND, dashboardResendRoutes(dashboardResendDialect()))
    .route(API_PATHS.DASHBOARD, dashboardRestRoutes(dashboardMethods()))
    .all('*', () => {
      throw routeMissing()
    })
    .onError((cause, c) => {
      if (cause instanceof Response) return cause
      const keySent = dashboardBearerOf(c.req.raw) !== null
      const error = keyRefusalOf(dashboardErrorOf(cause), keySent)
      if (error.kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR) log.error('handler_failed', { cause })
      if (error.kind === DASHBOARD_ERROR_CODES.UNAUTHORIZED) {
        c.header(DASHBOARD_CHALLENGE_HEADER, oauthChallenge(issuerOf(slots, c), c.req.path))
      }
      if (error.message === DASHBOARD_KEY_REQUESTS_BUSY) {
        c.header(DASHBOARD_RETRY_AFTER_HEADER, String(DASHBOARD_KEY_REQUESTS_PERIOD_SECONDS))
      }
      return c.json(dashboardErrorBody(error, c.get('requestId') ?? ''), error.status as never)
    })
