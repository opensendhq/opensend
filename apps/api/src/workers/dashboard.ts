import {
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_SAFE_METHODS,
  DASHBOARD_WORKER_HEADER,
  DASHBOARD_WORKER_NAME,
} from '#api/constants/dashboard'
import { amazonSesQueueTurn } from '#api/lib/dashboard/amazon-ses-queue'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { cloudflareEmailLooksBegun } from '#api/lib/dashboard/cloudflare-email-looks'
import { openEmailLooksBegun } from '#api/lib/dashboard/open-email-looks'
import { tellOfFullDatabase } from '#api/lib/dashboard/database-watch'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { sweepMarkedWorkspace } from '#api/lib/dashboard/image-discovery'
import { copyDueImages } from '#api/lib/dashboard/image-rows'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { copyDueInboundFiles } from '#api/lib/dashboard/inbound-files'
import {
  advanceInboxes,
  askInboxAgents,
  emptyTrash,
} from '#api/lib/dashboard/inbox-schedule'
import { reportExtraEmails } from '#api/lib/dashboard/extra-emails'
import { sendDueNotices } from '#api/lib/dashboard/notices-due'
import {
  dashboardAmazonSesFor,
  dashboardCloudflareEmailFor,
  dashboardOpenEmailFor,
  dashboardPlatformFor,
  dashboardPortsFor,
} from '#api/lib/dashboard/ports'
import { advanceSandbox } from '#api/lib/dashboard/sandbox'
import { measureStorage } from '#api/lib/dashboard/storage-measure'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { textSettled } from '#api/lib/dashboard/text-room'
import { deliverDueWebhooks } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardPorts, DashboardWorker } from '#api/types/interfaces/dashboard'
import type { DashboardDefer } from '#api/types/types/dashboard'
import type { ExecutionContext } from 'hono'

const log = createLog(DASHBOARD_LOG_SCOPE)

const dashboardApp = dashboardGroupApp({
  store: dashboardStoreFor,
  ports: dashboardPortsFor,
  auth: dashboardAuthFor,
  platform: dashboardPlatformFor,
  openEmail: dashboardOpenEmailFor,
  cloudflare: dashboardCloudflareEmailFor,
})

const stamped = (response: Response): Response => {
  const marked = new Response(response.body, response)
  marked.headers.set(DASHBOARD_WORKER_HEADER, DASHBOARD_WORKER_NAME)
  return marked
}

export const handleDashboardRequest = async (
  request: Request,
  env: DashboardEnv,
  context: ExecutionContext,
): Promise<Response> => {
  const answering = Promise.resolve(dashboardApp.fetch(request, env, context))
  if (!DASHBOARD_SAFE_METHODS.includes(request.method)) {
    context.waitUntil(answering.catch(() => undefined))
  }
  return stamped(await answering)
}

export const handleDashboardSchedule = async (
  _controller: unknown,
  env: DashboardEnv,
  context?: ExecutionContext,
): Promise<void> => {
  const store = dashboardStoreFor(env)
  const ports = dashboardPortsFor(env, store)
  const scheduled: DashboardPorts = { ...ports, queuesWebhooks: true }
  const defer: DashboardDefer = (work) => context?.waitUntil(work)
  const jobs = {
    handOverHeldEmails,
    advanceSandbox,
    advanceInboxes,
    advanceAutomations,
    advanceImports,
    deliverDueWebhooks: () => deliverDueWebhooks(store, ports),
    sendDueNotices,
    reportExtraEmails,
    sweepMarkedWorkspace,
    copyDueImages,
    copyDueInboundFiles,
    emptyTrash,
    measureStorage,
    tidyOldRows: () => tidyOldRows(store, ports.now()),
    advanceDueBroadcasts,
    tellOfFullDatabase,
    askInboxAgents,
    lookAtDomains: () => {
      const deps = { store, ports: { ...scheduled, webhooksAfter: defer }, platform: null }
      cloudflareEmailLooksBegun(deps, dashboardCloudflareEmailFor(env, store))
      openEmailLooksBegun(deps, dashboardOpenEmailFor(env, store))
    },
  }
  const failures: unknown[] = []
  for (const [name, job] of Object.entries(jobs)) {
    try {
      await job(store, scheduled)
    } catch (cause) {
      log.error('schedule_job_failed', { job: name, cause })
      failures.push(cause)
    }
    await textSettled(store, ports.now())
  }
  if (failures.length > 0) throw failures[0]
}

export const handleDashboardQueue = async (
  env: DashboardEnv,
  signal: AbortSignal,
  defer: DashboardDefer,
): Promise<number | null> => {
  const store = dashboardStoreFor(env)
  const amazonSes = dashboardAmazonSesFor(env, store)
  if (!amazonSes) return null
  const ports: DashboardPorts = { ...dashboardPortsFor(env, store), webhooksAfter: defer }
  return amazonSesQueueTurn({ store, ports, platform: null }, amazonSes, signal)
}

const dashboardWorker: DashboardWorker = {
  fetch: handleDashboardRequest,
  scheduled: handleDashboardSchedule,
}

export { dashboardWorker as default }
