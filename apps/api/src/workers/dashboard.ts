import { reportExtraEmails } from '#api/lib/dashboard/plan-usage'
import { DASHBOARD_WORKER_HEADER, DASHBOARD_WORKER_NAME } from '#api/constants/dashboard'
import { dashboardAuthFor } from '#api/lib/dashboard/auth'
import { advanceAutomations } from '#api/lib/dashboard/automation-engine'
import { advanceDueBroadcasts } from '#api/lib/dashboard/broadcast-send'
import { handOverHeldEmails } from '#api/lib/dashboard/email-holds'
import { tidyOldRows } from '#api/lib/dashboard/housekeeping'
import { sweepMarkedWorkspace } from '#api/lib/dashboard/image-discovery'
import { copyDueImages } from '#api/lib/dashboard/image-rows'
import { advanceImports } from '#api/lib/dashboard/import-run'
import { copyDueInboundFiles } from '#api/lib/dashboard/inbound-files'
import { sendDueNotices } from '#api/lib/dashboard/notices'
import {
  dashboardOpenEmailFor,
  dashboardPlatformFor,
  dashboardPortsFor,
} from '#api/lib/dashboard/ports'
import { advanceSandbox } from '#api/lib/dashboard/sandbox'
import { measureStorage } from '#api/lib/dashboard/storage-measure'
import { dashboardStoreFor } from '#api/lib/dashboard/store'
import { retryDueDeliveries } from '#api/lib/dashboard/webhook-delivery'
import { dashboardGroupApp } from '#api/routes/dashboard-group'
import type { DashboardEnv, DashboardWorker } from '#api/types/interfaces/dashboard'
import type { ExecutionContext } from 'hono'

const dashboardApp = dashboardGroupApp({
  store: dashboardStoreFor,
  ports: dashboardPortsFor,
  auth: dashboardAuthFor,
  platform: dashboardPlatformFor,
  openEmail: dashboardOpenEmailFor,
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
): Promise<Response> => stamped(await dashboardApp.fetch(request, env, context))

export const handleDashboardSchedule = async (
  _controller: unknown,
  env: DashboardEnv,
): Promise<void> => {
  const store = dashboardStoreFor(env)
  const ports = dashboardPortsFor(env, store)
  await retryDueDeliveries(store, ports)
  await handOverHeldEmails(store, ports)
  await advanceSandbox(store, ports)
  await advanceDueBroadcasts(store, ports)
  await advanceAutomations(store, ports)
  await reportExtraEmails(store, ports)
  await sendDueNotices(store, ports)
  await advanceImports(store, ports)
  await sweepMarkedWorkspace(store, ports)
  await copyDueImages(store, ports)
  await copyDueInboundFiles(store, ports)
  await measureStorage(store, ports)
  await tidyOldRows(store, ports.now())
}

const dashboardWorker: DashboardWorker = {
  fetch: handleDashboardRequest,
  scheduled: handleDashboardSchedule,
}

export { dashboardWorker as default }
