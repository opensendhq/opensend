import { ADMIN_WORKER_NAME } from '#api/constants/admin'
import { DASHBOARD_WORKER_HEADER } from '#api/constants/dashboard'
import { adminAuthFor } from '#api/lib/admin/auth'
import { adminPortsFor } from '#api/lib/admin/mail'
import { adminGroupApp } from '#api/routes/admin-group'
import type { AdminEnv, AdminWorker } from '#api/types/interfaces/admin'
import type { ExecutionContext } from 'hono'

const adminApp = adminGroupApp({ auth: adminAuthFor, ports: (env) => adminPortsFor(env) })

const stamped = (response: Response): Response => {
  const marked = new Response(response.body, response)
  marked.headers.set(DASHBOARD_WORKER_HEADER, ADMIN_WORKER_NAME)
  return marked
}

export const handleAdminRequest = async (
  request: Request,
  env: AdminEnv,
  context: ExecutionContext,
): Promise<Response> => stamped(await adminApp.fetch(request, env, context))

const adminWorker: AdminWorker = {
  fetch: handleAdminRequest,
}

export { adminWorker as default }
