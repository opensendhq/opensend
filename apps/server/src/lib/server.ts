import { API_PATHS } from '@repo/api/constants/api-paths'
import { dashboardPlanLimitsOf } from '@repo/api/constants/dashboard-plans'
import { instanceServer } from '@repo/api/lib/dashboard/instance'
import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import { handleDashboardRequest, handleDashboardSchedule } from '@repo/api/workers/dashboard'
import {
  SERVER_API_DISCOVERY,
  SERVER_CLIENT_ADDRESS_HEADER,
  SERVER_DEFAULT_HOST,
  SERVER_ENV,
  SERVER_FORWARDED_HEADER,
  SERVER_FORWARDED_SEPARATOR,
  SERVER_LOOPBACK_ADDRESSES,
  SERVER_OVERRULED,
  SERVER_SCHEDULE_MS,
  SERVER_SENDINGS,
  SERVER_SITE_METHODS,
  SERVER_STOP_GRACE_MS,
  SERVER_UNKNOWN_ADDRESS,
  SERVER_WILDCARD_HOSTS,
} from '#server/constants/server'
import { engineEnvOf, loadEngine } from '#server/lib/engine-underneath'
import { openInstance } from '#server/lib/instance'
import { consoleSink, errorText, serverLog } from '#server/lib/log'
import { builtSiteFolder, siteHandler } from '#server/lib/site'
import type {
  EngineModule,
  EngineUnderneath,
  RunningServer,
  ServerParts,
  ServerSettings,
} from '#server/types/interfaces/server'
import type {
  ServerRequestContext,
  ServerSchedule,
  ServerSending,
} from '#server/types/types/server'

const engineFor = async (
  settings: ServerSettings,
  parts: ServerParts,
): Promise<EngineModule | null> => {
  if (settings.passed.NEXTMAIL_API_KEY || !settings.engine) return null
  return parts.engine === undefined ? loadEngine() : parts.engine
}

const sendingOf = (settings: ServerSettings, engine: EngineUnderneath | null): ServerSending => {
  if (engine) return SERVER_SENDINGS.ENGINE
  return settings.passed.NEXTMAIL_API_KEY ? SERVER_SENDINGS.PLATFORM : SERVER_SENDINGS.NONE
}

export const clientAddress = (request: Request, peer: string | null): string => {
  const forwarded = request.headers.get(SERVER_FORWARDED_HEADER)
  if (peer && forwarded && SERVER_LOOPBACK_ADDRESSES.includes(peer)) {
    const nearest = forwarded.split(SERVER_FORWARDED_SEPARATOR).at(-1)?.trim()
    if (nearest) return nearest
  }
  return peer ?? SERVER_UNKNOWN_ADDRESS
}

const limitsText = (limits: Record<string, number>): string =>
  JSON.stringify(Object.entries(limits).sort(([left], [right]) => left.localeCompare(right)))

const overruledOf = async (settings: ServerSettings, env: DashboardEnv): Promise<string[]> => {
  const held = await instanceServer(env)
  if (!held.saved) return []
  const given = dashboardPlanLimitsOf(settings.planLimits).limits
  return [
    ...(settings.signUpsGiven && settings.signUps !== held.signUps ? [SERVER_ENV.SIGN_UPS] : []),
    ...(settings.planLimits && limitsText(given) !== limitsText(held.limits)
      ? [SERVER_ENV.PLAN_LIMITS]
      : []),
  ]
}

const isApi = (pathname: string): boolean =>
  pathname === API_PATHS.DASHBOARD ||
  pathname.startsWith(`${API_PATHS.DASHBOARD}/`) ||
  SERVER_API_DISCOVERY.includes(pathname)

export const startServer = async (
  settings: ServerSettings,
  parts: ServerParts = {},
): Promise<RunningServer> => {
  const log = serverLog(parts.log ?? consoleSink)
  const instance = openInstance(settings)
  const pending = new Set<Promise<void>>()
  const schedules: ServerSchedule[] = []
  const engines: EngineUnderneath[] = []

  try {
    const { migrations } = instance
    const module = await engineFor(settings, parts)
    if (module) engines.push(await module.runEngine(engineEnvOf(settings)))
    const engine = engines[0] ?? null
    const env: DashboardEnv = {
      ...instance.env,
      ...(engine ? { NEXTMAIL_API_URL: engine.localUrl, NEXTMAIL_API_KEY: engine.ownerKey ?? '' } : {}),
    }
    const site = siteHandler(settings.siteDir ?? builtSiteFolder())
    const overruled = await overruledOf(settings, env)

    const contextOf = (): ServerRequestContext =>
      ({
        waitUntil: (work: Promise<unknown>) => {
          const tracked: Promise<void> = Promise.resolve(work)
            .then(
              () => undefined,
              (error: unknown) => log.warn('background_failed', { error: errorText(error) }),
            )
            .finally(() => pending.delete(tracked))
          pending.add(tracked)
        },
        passThroughOnException: () => undefined,
        props: {},
      }) as ServerRequestContext

    const toEngine = (request: Request, target: string, base: string): Promise<Response> | Response => {
      if (!SERVER_SITE_METHODS.includes(request.method)) return new Response(null, { status: 405 })
      return fetch(new URL(target, base), {
        method: request.method,
        headers: request.headers,
        redirect: 'manual',
      })
    }

    const answered = (request: Request, peer: string | null): Promise<Response> | Response => {
      const { pathname, search } = new URL(request.url)
      const target = `${pathname}${search}`
      if (isApi(pathname)) {
        const inner = new Request(new URL(target, settings.url), request)
        inner.headers.set(SERVER_CLIENT_ADDRESS_HEADER, clientAddress(request, peer))
        return handleDashboardRequest(inner, env, contextOf())
      }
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
      fetch: (request, server) => {
        if (closing.length > 0) return new Response(null, { status: 503 })
        const peer = server.requestIP(request)?.address ?? null
        const work: Promise<Response> = Promise.resolve(answered(request, peer)).finally(() =>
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
      const run = handleDashboardSchedule(null, env)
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
    const sending = sendingOf(settings, engine)
    if (overruled.length > 0) {
      log.warn('settings_overruled', { settings: overruled, why: SERVER_OVERRULED })
    }
    log.info('server_started', { url: settings.url, port, sending, migrations: migrations.length })

    return {
      url: settings.url,
      localUrl: `http://${local}:${port}`,
      port,
      sending,
      migrations,
      overruled,
      runSchedule,
      stop: async () => {
        for (const schedule of schedules) clearInterval(schedule)
        closing.push(Date.now())
        await Promise.race([Promise.allSettled(inFlight), Bun.sleep(SERVER_STOP_GRACE_MS)])
        await http.stop(true)
        await Promise.allSettled([...runs, ...pending])
        await engine?.stop()
        instance.close()
      },
    }
  } catch (error) {
    for (const schedule of schedules) clearInterval(schedule)
    await Promise.allSettled(engines.map((engine) => engine.stop()))
    instance.close()
    throw error
  }
}
