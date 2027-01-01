import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_SECURE_PROTOCOL } from '@repo/api/constants/dashboard-headers'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { DASHBOARD_REQUEST_MAX_BYTES } from '@repo/api/constants/dashboard-requests'
import { DASHBOARD_PLATFORM_TENANCIES } from '@repo/api/constants/dashboard-sets'
import { dashboardPlanLimitsOf } from '@repo/api/constants/dashboard-plans'
import {
  amazonSesKeyIn,
  amazonSesKeyOf,
  amazonSesKeyText,
} from '@repo/api/lib/dashboard/amazon-ses-key'
import {
  instanceSending,
  instanceSendingChangeTaken,
  instanceServer,
  instanceSetupCode,
} from '@repo/api/lib/dashboard/instance'
import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import type {
  DashboardInstanceSending,
  DashboardSmtpHost,
} from '@repo/api/types/interfaces/dashboard-host'
import { handleDashboardRequest, handleDashboardSchedule } from '@repo/api/workers/dashboard'
import type { BlockList } from 'node:net'
import {
  SERVER_AMAZON_SES_KEY_ENV,
  SERVER_API_DISCOVERY,
  SERVER_CLIENT_ADDRESS_HEADER,
  SERVER_CLOUDFLARE_TOKEN_ENV,
  SERVER_DEFAULT_HOST,
  SERVER_DISCONNECTED,
  SERVER_ENV,
  SERVER_FORWARDED_HEADER,
  SERVER_FORWARDED_SEPARATOR,
  SERVER_IDLE_SECONDS,
  SERVER_KEY_UNREAD,
  SERVER_OPEN_EMAIL_KEY_ENV,
  SERVER_OTHERS_OFF,
  SERVER_OVERRULED,
  SERVER_PATIENT_PATHS,
  SERVER_PLATFORM_KEY_ENV,
  SERVER_SCHEDULE_MS,
  SERVER_SENDINGS,
  SERVER_SITE_METHODS,
  SERVER_STOP_GRACE_MS,
  SERVER_UNKNOWN_ADDRESS,
  SERVER_WILDCARD_HOSTS,
  serverEngineStartFailed,
} from '#server/constants/server'
import { engineEnvOf, loadEngine } from '#server/lib/engine-underneath'
import { openInstance } from '#server/lib/instance'
import { consoleSink, errorText, serverLog } from '#server/lib/log'
import { setupAddress } from '#server/lib/owner'
import { onceArrived } from '#server/lib/once-arrived'
import { packedAnswer } from '#server/lib/packed-answer'
import { forwardedAddress, isTrustedPeer, trustedProxiesOf } from '#server/lib/proxies'
import { startQueue } from '#server/lib/queue'
import { builtSiteFolder, siteHandler } from '#server/lib/site'
import { startSmtpRelay } from '#server/lib/smtp-relay'
import type {
  EngineModule,
  EngineUnderneath,
  RunningServer,
  ServerGivenKey,
  ServerInstance,
  ServerLive,
  ServerParts,
  ServerPlan,
  ServerSettings,
} from '#server/types/interfaces/server'
import type {
  ServerHostFacts,
  ServerRequestContext,
  ServerSchedule,
  ServerSending,
} from '#server/types/types/server'
import type { SmtpRelay } from '#server/types/interfaces/smtp'
import type { SmtpApi } from '#server/types/types/smtp'

const moduleFor = async (
  settings: ServerSettings,
  parts: ServerParts,
): Promise<EngineModule | null> => {
  if (!settings.engine) return null
  return parts.engine === undefined ? loadEngine() : parts.engine
}

export const platformTenancyOf = (settings: ServerSettings): string =>
  settings.passed.PLATFORM_TENANCY?.trim() || DASHBOARD_PLATFORM_TENANCIES.SHARED

const keysGivenIn = (passed: DashboardEnv): ServerGivenKey[] => {
  const amazonSes = amazonSesKeyIn(passed)
  return [
    {
      sending: SERVER_SENDINGS.PLATFORM,
      key: passed.NEXTMAIL_API_KEY ?? '',
      name: SERVER_PLATFORM_KEY_ENV,
    },
    {
      sending: SERVER_SENDINGS.OPENEMAIL,
      key: passed.OPENEMAIL_API_KEY ?? '',
      name: SERVER_OPEN_EMAIL_KEY_ENV,
    },
    {
      sending: SERVER_SENDINGS.CLOUDFLARE,
      key: passed.CLOUDFLARE_EMAIL_TOKEN ?? '',
      name: SERVER_CLOUDFLARE_TOKEN_ENV,
    },
    {
      sending: SERVER_SENDINGS.SES,
      key: amazonSes ? amazonSesKeyText(amazonSes) : '',
      name: SERVER_AMAZON_SES_KEY_ENV,
    },
  ].filter(({ key }) => key !== '')
}

const planOf = (
  settings: ServerSettings,
  chosen: DashboardInstanceSending,
  installed: boolean,
): ServerPlan => {
  const underneath = installed ? SERVER_SENDINGS.ENGINE : SERVER_SENDINGS.NONE
  const planWith = (sending: ServerSending, key: string): ServerPlan => ({
    sending,
    key,
    tenancy: sending === SERVER_SENDINGS.PLATFORM ? platformTenancyOf(settings) : '',
  })
  if (chosen.way === DASHBOARD_SERVER_SENDINGS.ENGINE) return planWith(underneath, '')
  if (chosen.way !== null && chosen.key) return planWith(chosen.way, chosen.key)
  const [given] = keysGivenIn(settings.passed)
  return given ? planWith(given.sending, given.key) : planWith(underneath, '')
}

const connectionOf = (plan: ServerPlan, engine: EngineUnderneath | null): DashboardEnv => {
  if (plan.sending === SERVER_SENDINGS.PLATFORM) {
    return { ...SERVER_OTHERS_OFF, NEXTMAIL_API_KEY: plan.key, PLATFORM_TENANCY: plan.tenancy }
  }
  if (plan.sending === SERVER_SENDINGS.OPENEMAIL) {
    return { ...SERVER_DISCONNECTED, OPENEMAIL_API_KEY: plan.key }
  }
  if (plan.sending === SERVER_SENDINGS.CLOUDFLARE) {
    return { ...SERVER_DISCONNECTED, CLOUDFLARE_EMAIL_TOKEN: plan.key }
  }
  const amazonSes = plan.sending === SERVER_SENDINGS.SES ? amazonSesKeyOf(plan.key) : null
  if (amazonSes) {
    return {
      ...SERVER_DISCONNECTED,
      AWS_SES_REGION: amazonSes.region,
      AWS_SES_ACCESS_KEY_ID: amazonSes.accessKeyId,
      AWS_SES_SECRET_ACCESS_KEY: amazonSes.secretAccessKey,
    }
  }
  if (plan.sending === SERVER_SENDINGS.ENGINE && engine) {
    return {
      ...SERVER_DISCONNECTED,
      NEXTMAIL_API_URL: engine.localUrl,
      NEXTMAIL_API_KEY: engine.ownerKey ?? '',
    }
  }
  return SERVER_DISCONNECTED
}

const hostOf = (plan: ServerPlan, installed: boolean): ServerHostFacts => ({
  engine: installed,
  running: plan.sending === SERVER_SENDINGS.NONE ? null : plan.sending,
  amazonSesRegion:
    plan.sending === SERVER_SENDINGS.SES ? (amazonSesKeyOf(plan.key)?.region ?? null) : null,
})

export const clientAddress = (
  request: Request,
  peer: string | null,
  trusted: BlockList | null = null,
): string => {
  const forwarded = request.headers.get(SERVER_FORWARDED_HEADER)
  if (peer && forwarded && isTrustedPeer(peer, trusted)) {
    const nearest = forwardedAddress(forwarded.split(SERVER_FORWARDED_SEPARATOR).at(-1) ?? '')
    if (nearest) return nearest
  }
  return peer ?? SERVER_UNKNOWN_ADDRESS
}

const limitsText = (limits: Record<string, number>): string =>
  JSON.stringify(Object.entries(limits).sort(([left], [right]) => left.localeCompare(right)))

const overruledOf = async (
  settings: ServerSettings,
  env: DashboardEnv,
  chosen: DashboardInstanceSending,
): Promise<string[]> => {
  const held = await instanceServer(env)
  if (!held.saved) return []
  const given = dashboardPlanLimitsOf(settings.planLimits).limits
  return [
    ...(settings.signUpsGiven && settings.signUps !== held.signUps ? [SERVER_ENV.SIGN_UPS] : []),
    ...(settings.planLimits && limitsText(given) !== limitsText(held.limits)
      ? [SERVER_ENV.PLAN_LIMITS]
      : []),
    ...keysGivenIn(settings.passed)
      .filter(({ key }) => chosen.way !== null && !chosen.unread && chosen.key !== key)
      .map(({ name }) => name),
  ]
}

const smtpHostOf = (settings: ServerSettings, smtp: SmtpRelay | null): DashboardSmtpHost | null =>
  smtp
    ? {
        host: new URL(settings.url).hostname,
        port: smtp.port,
        plainHost: smtp.plainPort === null ? null : (settings.smtp?.plain?.host ?? null),
        plainPort: smtp.plainPort,
      }
    : null

const isApi = (pathname: string): boolean =>
  pathname === API_PATHS.DASHBOARD ||
  pathname.startsWith(`${API_PATHS.DASHBOARD}/`) ||
  pathname === API_PATHS.DASHBOARD_MCP ||
  pathname === API_PATHS.DASHBOARD_MCP_CHATGPT ||
  pathname.startsWith(`${API_PATHS.DASHBOARD_HOOKS}/`) ||
  SERVER_API_DISCOVERY.includes(pathname)

export const startServer = async (
  settings: ServerSettings,
  parts: ServerParts = {},
): Promise<RunningServer> => {
  const log = serverLog(parts.log ?? consoleSink)
  const handed = Promise.withResolvers<SmtpApi>()
  handed.promise.catch(() => undefined)
  const smtp = settings.smtp
    ? await startSmtpRelay(settings.smtp, {
        name: new URL(settings.url).hostname,
        api: async (path, init, peer) => (await handed.promise)(path, init, peer),
        log,
        limits: parts.smtpLimits,
      })
    : null
  let instance: ServerInstance
  try {
    instance = openInstance(settings, smtpHostOf(settings, smtp), parts.lookup)
  } catch (error) {
    handed.reject(error)
    await smtp?.stop()
    throw error
  }
  const pending = new Set<Promise<void>>()
  const schedules: ServerSchedule[] = []
  const grace = parts.stopGraceMs ?? SERVER_STOP_GRACE_MS
  const live: ServerLive = {
    env: instance.env,
    engine: null,
    queue: null,
    sending: SERVER_SENDINGS.NONE,
    settled: Promise.resolve(),
  }

  const waitUntil = (work: Promise<unknown>): void => {
    const tracked: Promise<void> = Promise.resolve(work)
      .then(
        () => undefined,
        (error: unknown) => log.warn('background_failed', { error: errorText(error) }),
      )
      .finally(() => pending.delete(tracked))
    pending.add(tracked)
  }

  const workDone = async (): Promise<void> => {
    while (pending.size > 0) await Promise.allSettled(pending)
  }

  const queueLeft = (): void => {
    const { queue } = live
    live.queue = null
    if (queue) waitUntil(queue.stop())
  }

  try {
    const { migrations } = instance
    const module = await moduleFor(settings, parts)
    const installed = module !== null

    const applied = async (plan: ServerPlan): Promise<void> => {
      queueLeft()
      const running = live.engine
      if (plan.sending !== SERVER_SENDINGS.ENGINE && running) {
        live.engine = null
        await running.stop()
      }
      if (plan.sending === SERVER_SENDINGS.ENGINE && !live.engine && module) {
        live.engine = await module.runEngine(engineEnvOf(settings))
      }
      live.env = instance.envWith(connectionOf(plan, live.engine), hostOf(plan, installed))
      live.sending = plan.sending
      live.queue = startQueue(live.env, waitUntil, log)
    }

    const chosenNow = async (): Promise<DashboardInstanceSending> => {
      const chosen = await instanceSending(instance.env)
      if (chosen.unread) {
        log.warn('sending_key_unread', { sending: chosen.way, why: SERVER_KEY_UNREAD })
      }
      return chosen
    }

    const switched = async (): Promise<void> => {
      const plan = planOf(settings, await chosenNow(), installed)
      try {
        await applied(plan)
        log.info('sending_changed', { sending: live.sending })
      } catch (error) {
        log.error('sending_failed', { sending: plan.sending, error: errorText(error) })
        await applied({ sending: SERVER_SENDINGS.NONE, key: '', tenancy: '' }).catch((failure: unknown) =>
          log.error('sending_failed', { sending: SERVER_SENDINGS.NONE, error: errorText(failure) }),
        )
      }
    }

    const chosen = await chosenNow()
    const first = planOf(settings, chosen, installed)
    await applied(first).catch((error: unknown) => {
      if (first.sending !== SERVER_SENDINGS.ENGINE) throw error
      throw new Error(serverEngineStartFailed(errorText(error)))
    })
    const secure = new URL(settings.url).protocol === DASHBOARD_SECURE_PROTOCOL
    const site = siteHandler(settings.siteDir ?? builtSiteFolder(), secure)
    const trusted = trustedProxiesOf(settings.trustedProxies)
    const overruled = await overruledOf(settings, live.env, chosen)

    const contextOf = (): ServerRequestContext =>
      ({ waitUntil, passThroughOnException: () => undefined, props: {} }) as ServerRequestContext

    const toEngine = (request: Request, target: string, base: string): Promise<Response> | Response => {
      if (!SERVER_SITE_METHODS.includes(request.method)) return new Response(null, { status: 405 })
      return fetch(new URL(target, base), {
        method: request.method,
        headers: request.headers,
        redirect: 'manual',
      })
    }

    const toApi = async (request: Request): Promise<Response> => {
      await live.settled
      const env = live.env
      const response = await handleDashboardRequest(request, env, contextOf())
      if (instanceSendingChangeTaken(env)) live.settled = live.settled.then(switched)
      await live.settled
      return response
    }

    handed.resolve((path, init, peer) => {
      const request = new Request(new URL(path, settings.url), init)
      request.headers.set(SERVER_CLIENT_ADDRESS_HEADER, peer)
      return toApi(request)
    })

    const answered = (request: Request, peer: string | null): Promise<Response> | Response => {
      const { pathname, search } = new URL(request.url)
      const target = `${pathname}${search}`
      if (isApi(pathname)) {
        const inner = new Request(new URL(target, settings.url), request)
        inner.headers.set(SERVER_CLIENT_ADDRESS_HEADER, clientAddress(request, peer, trusted))
        return toApi(inner).then((response) => packedAnswer(request, response))
      }
      const engine = live.engine
      const shown = engine?.publicPaths ?? []
      if (engine && shown.some((prefix) => pathname.startsWith(prefix))) {
        return toEngine(request, target, engine.localUrl)
      }
      return site(request)
    }

    const inFlight = new Set<Promise<Response>>()
    const closing: number[] = []

    const http = Bun.serve({
      hostname: settings.host,
      port: settings.port,
      maxRequestBodySize: DASHBOARD_REQUEST_MAX_BYTES,
      fetch: (request, server) => {
        if (closing.length > 0) return new Response(null, { status: 503 })
        const peer = server.requestIP(request)?.address ?? null
        const kept = (): void => server.timeout(request, SERVER_IDLE_SECONDS)
        if (SERVER_PATIENT_PATHS.includes(new URL(request.url).pathname)) kept()
        const asked = onceArrived(request, kept)
        const work: Promise<Response> = Promise.resolve(answered(asked, peer)).finally(() =>
          inFlight.delete(work),
        )
        inFlight.add(work)
        return work
      },
      error: (error) => {
        log.error('request_failed', { error: errorText(error) })
        return new Response(null, { status: 500 })
      },
    })

    const runs: Promise<void>[] = []
    const runSchedule = async (): Promise<void> => {
      if (runs.length > 0) return
      const run = handleDashboardSchedule(null, live.env, contextOf())
        .catch((error: unknown) => log.error('schedule_failed', { error: errorText(error) }))
        .finally(() => {
          runs.length = 0
        })
      runs.push(run)
      await run
    }
    schedules.push(setInterval(() => void runSchedule(), SERVER_SCHEDULE_MS))

    const port = http.port ?? settings.port
    const local = SERVER_WILDCARD_HOSTS.includes(settings.host) ? SERVER_DEFAULT_HOST : settings.host
    if (overruled.length > 0) {
      log.warn('settings_overruled', { settings: overruled, why: SERVER_OVERRULED })
    }
    log.info('server_started', {
      url: settings.url,
      port,
      sending: live.sending,
      migrations: migrations.length,
    })
    const setupCode = await instanceSetupCode(live.env)
    if (setupCode) {
      log.info('setup_needed', { open: setupAddress(settings, setupCode), code: setupCode })
    }

    return {
      url: settings.url,
      localUrl: `http://${local}:${port}`,
      port,
      get sending() {
        return live.sending
      },
      migrations,
      overruled,
      setupCode,
      smtp,
      runSchedule,
      stop: async () => {
        const over = Bun.sleep(grace)
        const inTime = (work: Promise<unknown>): Promise<unknown> => Promise.race([work, over])
        for (const schedule of schedules) clearInterval(schedule)
        closing.push(Date.now())
        queueLeft()
        await inTime(Promise.allSettled([smtp?.stop(), ...inFlight]))
        await http.stop(true)
        await inTime(live.settled)
        queueLeft()
        await inTime(Promise.allSettled(runs).then(workDone))
        await live.engine?.stop()
        instance.close()
      },
    }
  } catch (error) {
    handed.reject(error)
    await smtp?.stop()
    for (const schedule of schedules) clearInterval(schedule)
    queueLeft()
    await Promise.race([workDone(), Bun.sleep(grace)])
    await live.engine?.stop().catch(() => undefined)
    instance.close()
    throw error
  }
}
