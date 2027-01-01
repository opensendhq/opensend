import {
  ADMIN_CORS_ALLOW_HEADERS,
  ADMIN_CORS_ALLOW_METHODS,
  ADMIN_CORS_EXPOSE_HEADERS,
  ADMIN_CORS_MAX_AGE_SECONDS,
  ADMIN_DEV_CODE_EMAIL_PARAM,
  ADMIN_DEV_CODE_MISSING_STATUS,
  ADMIN_DONE_BODY,
  ADMIN_FETCH_SITE_HEADER,
  ADMIN_FOREIGN_FETCH_SITE,
  ADMIN_HEALTH_BODY,
  ADMIN_LOG_EVENTS,
  ADMIN_LOG_SCOPE,
  ADMIN_METHODS,
  ADMIN_NO_DEV_CODE,
  ADMIN_SECURE_PROTOCOL,
  ADMIN_SECURITY_HEADERS,
  ADMIN_SIGN_IN_OFF,
  ADMIN_TRANSPORT_SECURITY,
  ADMIN_TRANSPORT_SECURITY_HEADER,
} from '#api/constants/admin'
import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import {
  ADMIN_ACCESS,
  ADMIN_EDIT_BODY_MAX,
  ADMIN_ERROR_CODES,
} from '#api/constants/admin-contract'
import { ADMIN_DATA_LOG_EVENTS, ADMIN_EDIT_SIDES } from '#api/constants/admin-data'
import { DASHBOARD_ORIGIN_HEADER, DASHBOARD_REQUEST_ID_HEADER } from '#api/constants/dashboard'
import { DASHBOARD_SET_COOKIE_HEADER } from '#api/constants/dashboard-auth'
import { adminAccessRefusal } from '#api/lib/admin/access'
import { adminAccessReturnUrl } from '#api/lib/admin/access-return'
import { adminAppOrigin } from '#api/lib/admin/config'
import { adminErrorBody, adminErrorStatus, adminRequestId } from '#api/lib/admin/errors'
import { adminActivityEvent, adminUserActivity } from '#api/lib/admin/activity'
import { adminWorkspaceBilling } from '#api/lib/admin/billing'
import { adminOverview } from '#api/lib/admin/overview'
import { adminUser, adminUsers } from '#api/lib/admin/people'
import { adminDomain, adminDomains } from '#api/lib/admin/domains'
import { adminMailbox, adminMailboxes, adminReceived } from '#api/lib/admin/mailboxes'
import {
  adminDomainsInput,
  adminEmailsInput,
  adminIdOf,
  adminMailboxesInput,
  adminPageOf,
  adminPeriodOf,
  adminReceivedInput,
  adminSystemMailFeedInput,
  adminSystemMailsInput,
  adminSystemMailWaitingInput,
  adminUserActivityInput,
  adminUsersInput,
  adminVisitsInput,
  adminWorkspacesInput,
} from '#api/lib/admin/query'
import { AdminRefusal } from '#api/lib/admin/refusal'
import {
  adminUserVisits,
  adminVisit,
  adminVisits,
  adminVisitsSummary,
} from '#api/lib/admin/visits'
import { adminUserProfileChange } from '#api/lib/admin/user-profile'
import { adminUserTwoFactorOff } from '#api/lib/admin/user-two-factor'
import { adminWorkspaceSettingsChange } from '#api/lib/admin/workspace-settings'
import { adminWorkspace, adminWorkspaces } from '#api/lib/admin/workspaces'
import { bucketFiles } from '#api/lib/dashboard/files'
import { createLog } from '#api/lib/log'
import type { AdminAuthAnswer, AdminGroupSlots } from '#api/types/interfaces/admin'
import type { AdminDoneBody, AdminSessionBody } from '#api/types/interfaces/admin-contract'
import type {
  AdminChangeRun,
  AdminDefer,
  AdminHonoEnv,
  AdminRead,
} from '#api/types/types/admin'
import type { AdminErrorCode } from '#api/types/types/admin-contract'
import { Hono, type Context, type MiddlewareHandler } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { routePath } from 'hono/route'
import { cors } from 'hono/cors'
import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { adminEmail, adminEmails } from '#api/lib/admin/sends'
import { adminEmailsSummary } from '#api/lib/admin/sends-summary'
import { adminSystemMailFeed } from '#api/lib/admin/system-mail-feed'
import { adminSystemMailLetter } from '#api/lib/admin/system-mail-letter'
import { adminSystemMailsSummary } from '#api/lib/admin/system-mail-summary'
import { adminSystemMailsWaiting } from '#api/lib/admin/system-mail-waiting'
import { adminSystemMail, adminSystemMails } from '#api/lib/admin/system-mails'

const log = createLog(ADMIN_LOG_SCOPE)

const requestIdOf = (c: Context<AdminHonoEnv>): string =>
  c.get('requestId') ?? adminRequestId(c.req.header(DASHBOARD_REQUEST_ID_HEADER))

const refusedWith = (
  c: Context<AdminHonoEnv>,
  code: AdminErrorCode,
  field: string = '',
): Response =>
  c.json(
    adminErrorBody(code, requestIdOf(c), field),
    adminErrorStatus(code) as ContentfulStatusCode,
  )

const withHeader = (response: Response, name: string, value: string): Response => {
  try {
    response.headers.set(name, value)
    return response
  } catch {
    const copy = new Response(response.body, response)
    copy.headers.set(name, value)
    return copy
  }
}

const withSecurityHeaders = (answer: Response, url: string): Response => {
  let response = answer
  for (const [name, value] of Object.entries(ADMIN_SECURITY_HEADERS)) {
    response = withHeader(response, name, value)
  }
  if (new URL(url).protocol === ADMIN_SECURE_PROTOCOL) {
    response = withHeader(response, ADMIN_TRANSPORT_SECURITY_HEADER, ADMIN_TRANSPORT_SECURITY)
  }
  return response
}

const scoped: MiddlewareHandler<AdminHonoEnv> = async (c, next) => {
  const requestId = adminRequestId(c.req.header(DASHBOARD_REQUEST_ID_HEADER))
  c.set('requestId', requestId)
  c.set('appOrigin', adminAppOrigin(c.env))
  c.header(DASHBOARD_REQUEST_ID_HEADER, requestId)
  await next()
  const response = withSecurityHeaders(c.res, c.req.url)
  if (response !== c.res) c.res = response
}

const adminCors: MiddlewareHandler<AdminHonoEnv> = cors({
  origin: (origin, c: Context<AdminHonoEnv>) =>
    origin && origin === c.var.appOrigin ? origin : null,
  credentials: true,
  allowHeaders: ADMIN_CORS_ALLOW_HEADERS,
  exposeHeaders: ADMIN_CORS_EXPOSE_HEADERS,
  allowMethods: ADMIN_CORS_ALLOW_METHODS,
  maxAge: ADMIN_CORS_MAX_AGE_SECONDS,
})

const accessRefusalOf = async (
  c: Context<AdminHonoEnv>,
  appOrigin: string | null,
): Promise<Response | null> => {
  const code = await adminAccessRefusal(c.req.raw, appOrigin)
  if (!code) return null
  c.header(ADMIN_ACCESS.MARK_HEADER, ADMIN_ACCESS.REFUSED_VALUE)
  return refusedWith(c, code)
}

const markedPassed = (answer: Response): Response =>
  withHeader(answer, ADMIN_ACCESS.MARK_HEADER, ADMIN_ACCESS.PASSED_VALUE)

const throughAccess: MiddlewareHandler<AdminHonoEnv> = async (c, next) => {
  const refusal = await accessRefusalOf(c, c.var.appOrigin)
  if (refusal) return refusal
  await next()
  const response = markedPassed(c.res)
  if (response !== c.res) c.res = response
}

const configured: MiddlewareHandler<AdminHonoEnv> = async (c, next) => {
  if (c.var.appOrigin) return next()
  log.error(ADMIN_LOG_EVENTS.MISCONFIGURED, {})
  return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE)
}

const unmatched = async (c: Context<AdminHonoEnv>): Promise<Response> => {
  if (c.req.method === ADMIN_METHODS.OPTIONS) {
    return withSecurityHeaders(refusedWith(c, ADMIN_ERROR_CODES.ADMIN_NOT_FOUND), c.req.url)
  }
  const appOrigin = adminAppOrigin(c.env)
  const refusal = await accessRefusalOf(c, appOrigin)
  const missing = appOrigin
    ? ADMIN_ERROR_CODES.ADMIN_NOT_FOUND
    : ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE
  return withSecurityHeaders(refusal ?? markedPassed(refusedWith(c, missing)), c.req.url)
}

const fromPanel: MiddlewareHandler<AdminHonoEnv> = async (c, next) => {
  const origin = c.req.header(DASHBOARD_ORIGIN_HEADER)
  const requestedWith = c.req.header(ADMIN_ACCESS.REQUESTED_WITH_HEADER)
  const foreign =
    origin !== c.var.appOrigin ||
    c.req.header(ADMIN_FETCH_SITE_HEADER) === ADMIN_FOREIGN_FETCH_SITE ||
    requestedWith !== ADMIN_ACCESS.REQUESTED_WITH_VALUE
  if (!foreign) return next()
  log.warn(ADMIN_LOG_EVENTS.ORIGIN_REFUSED, {
    method: c.req.method,
    path: c.req.path,
    origin: origin ?? null,
    requestedWith: requestedWith ?? null,
  })
  return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED)
}

const editBody: MiddlewareHandler<AdminHonoEnv> = bodyLimit({
  maxSize: ADMIN_EDIT_BODY_MAX,
  onError: (c: Context<AdminHonoEnv>) =>
    refusedWith(c, ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST, ADMIN_EDIT_SIDES.BODY),
})

const deferOf = (c: Context<AdminHonoEnv>): AdminDefer => {
  try {
    const held = c.executionCtx
    return (work) => held.waitUntil(work)
  } catch {
    return (work) => void work
  }
}

const answered = (
  c: Context<AdminHonoEnv>,
  answer: AdminAuthAnswer | null,
  body: AdminDoneBody | AdminSessionBody = ADMIN_DONE_BODY,
): Response => {
  if (!answer) return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF)
  for (const cookie of answer.cookies) {
    c.header(DASHBOARD_SET_COOKIE_HEADER, cookie, { append: true })
  }
  return answer.refusal ? refusedWith(c, answer.refusal) : c.json(body)
}

const reading =
  (slots: AdminGroupSlots, read: AdminRead) =>
  async (c: Context<AdminHonoEnv>): Promise<Response> => {
    const auth = slots.auth(c.env)
    const db = c.env.DB
    if (!auth || !db) return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF)
    const found = await auth.adminOf(c.req.raw)
    for (const cookie of found.cookies) {
      c.header(DASHBOARD_SET_COOKIE_HEADER, cookie, { append: true })
    }
    if (!found.admin) return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    const params = c.req.param() as Record<string, string>
    const id = params.id ?? ''
    try {
      const body = await read({
        db,
        files: c.env.FILES ? bucketFiles(c.env.FILES) : null,
        query: new URL(c.req.url).searchParams,
        id,
        params,
        now: Date.now(),
        ports: slots.ports(c.env),
      })
      log.warn(ADMIN_DATA_LOG_EVENTS.READ, {
        admin: found.admin.email,
        path: routePath(c),
        id: id || null,
      })
      return c.json(body)
    } catch (error) {
      if (error instanceof AdminRefusal) return refusedWith(c, error.code, error.field)
      throw error
    }
  }

const changing =
  (slots: AdminGroupSlots, change: AdminChangeRun) =>
  async (c: Context<AdminHonoEnv>): Promise<Response> => {
    const auth = slots.auth(c.env)
    const db = c.env.DB
    if (!auth || !db) return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF)
    const text = await c.req.text()
    const found = await auth.adminOf(c.req.raw)
    for (const cookie of found.cookies) {
      c.header(DASHBOARD_SET_COOKIE_HEADER, cookie, { append: true })
    }
    if (!found.admin) return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT)
    const { id = '' } = c.req.param() as Record<string, string | undefined>
    try {
      const changed = await change({
        db,
        id: adminIdOf(id),
        text,
        now: Date.now(),
        admin: found.admin,
        ports: slots.ports(c.env),
        defer: deferOf(c),
      })
      if (changed.fields.length) {
        log.warn(ADMIN_DATA_LOG_EVENTS.CHANGED, {
          admin: found.admin.email,
          path: routePath(c),
          id,
          fields: changed.fields,
        })
      }
      return c.json(changed.body)
    } catch (error) {
      if (error instanceof AdminRefusal) return refusedWith(c, error.code, error.field)
      throw error
    }
  }

export const adminGroupApp = (slots: AdminGroupSlots) =>
  new Hono<AdminHonoEnv>()
    .use('*', scoped)
    .use('*', adminCors)
    .use('*', throughAccess)
    .use('*', configured)
    .get(ADMIN_API_PATHS.ACCESS_RETURN, (c) =>
      c.redirect(
        adminAccessReturnUrl(c.var.appOrigin ?? '', c.req.query(ADMIN_ACCESS.RETURN_PARAM)),
      ),
    )
    .use('*', fromPanel)
    .get(ADMIN_API_PATHS.HEALTH, (c) => c.json(ADMIN_HEALTH_BODY))
    .get(ADMIN_API_PATHS.SIGN_IN_OPTIONS, (c) =>
      c.json(slots.auth(c.env)?.options(c.req.raw) ?? ADMIN_SIGN_IN_OFF),
    )
    .get(ADMIN_API_PATHS.SIGN_IN_DEV_CODE, (c) => {
      const email = c.req.query(ADMIN_DEV_CODE_EMAIL_PARAM) ?? ''
      const code = slots.auth(c.env)?.devCodeFor(c.req.raw, email) ?? null
      return code ? c.json({ code }) : c.json(ADMIN_NO_DEV_CODE, ADMIN_DEV_CODE_MISSING_STATUS)
    })
    .get(ADMIN_API_PATHS.SESSION, async (c) => {
      const found = (await slots.auth(c.env)?.adminOf(c.req.raw)) ?? null
      const answer: AdminAuthAnswer | null = found && {
        cookies: found.cookies,
        refusal: found.admin ? null : ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT,
      }
      return answered(c, answer, found?.admin ?? ADMIN_DONE_BODY)
    })
    .post(ADMIN_API_PATHS.AUTH_SEND_CODE, async (c) =>
      answered(c, (await slots.auth(c.env)?.sendCode(c.req.raw, deferOf(c))) ?? null),
    )
    .post(ADMIN_API_PATHS.AUTH_SIGN_IN_CODE, async (c) => {
      const answer = (await slots.auth(c.env)?.signIn(c.req.raw)) ?? null
      return answered(c, answer, answer?.admin ?? ADMIN_DONE_BODY)
    })
    .post(ADMIN_API_PATHS.AUTH_SIGN_OUT, async (c) =>
      answered(c, (await slots.auth(c.env)?.signOut(c.req.raw)) ?? null),
    )
    .get(
      ADMIN_API_PATHS.OVERVIEW,
      reading(slots, ({ db, query, now }) => adminOverview(db, adminPeriodOf(query, now))),
    )
    .get(
      ADMIN_API_PATHS.USERS,
      reading(slots, ({ db, query, now }) => adminUsers(db, adminUsersInput(query, now))),
    )
    .get(
      ADMIN_API_PATHS.USER_VISITS,
      reading(slots, ({ db, query, id }) =>
        adminUserVisits(db, adminIdOf(id), adminPageOf(query)),
      ),
    )
    .get(
      ADMIN_API_PATHS.USER_ACTIVITY,
      reading(slots, ({ db, query, id, now }) =>
        adminUserActivity(db, adminUserActivityInput(query, adminIdOf(id), now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.USER,
      reading(slots, ({ db, id, now }) => adminUser(db, adminIdOf(id), now)),
    )
    .post(ADMIN_API_PATHS.USER_PROFILE, editBody, changing(slots, adminUserProfileChange))
    .post(ADMIN_API_PATHS.USER_TWO_FACTOR_OFF, editBody, changing(slots, adminUserTwoFactorOff))
    .get(
      ADMIN_API_PATHS.WORKSPACES,
      reading(slots, ({ db, query, now }) =>
        adminWorkspaces(db, adminWorkspacesInput(query, now), now),
      ),
    )
    .get(
      ADMIN_API_PATHS.EMAILS,
      reading(slots, ({ db, query, now }) => adminEmails(db, adminEmailsInput(query, now))),
    )
    .get(
      ADMIN_API_PATHS.EMAILS_SUMMARY,
      reading(slots, ({ db, query, now }) => adminEmailsSummary(db, adminPeriodOf(query, now))),
    )
    .get(
      ADMIN_API_PATHS.EMAIL,
      reading(slots, ({ db, files, id }) => adminEmail(db, files, adminIdOf(id))),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAILS,
      reading(slots, ({ db, query, now }) =>
        adminSystemMails(db, adminSystemMailsInput(query, now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY,
      reading(slots, ({ db, query, now }) => adminSystemMailsSummary(db, adminPeriodOf(query, now))),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS,
      reading(slots, ({ db, query, now }) =>
        adminSystemMailFeed(db, adminSystemMailFeedInput(query, now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAILS_WAITING,
      reading(slots, ({ db, query }) =>
        adminSystemMailsWaiting(db, adminSystemMailWaitingInput(query)),
      ),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAIL_LETTER,
      reading(slots, ({ db, query, id, ports, now }) =>
        adminSystemMailLetter(db, ports, adminIdOf(id), adminPeriodOf(query, now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.SYSTEM_MAIL,
      reading(slots, ({ db, id }) => adminSystemMail(db, adminIdOf(id))),
    )
    .get(
      ADMIN_API_PATHS.WORKSPACE,
      reading(slots, ({ db, id, now }) => adminWorkspace(db, adminIdOf(id), now)),
    )
    .post(
      ADMIN_API_PATHS.WORKSPACE_SETTINGS,
      editBody,
      changing(slots, adminWorkspaceSettingsChange),
    )
    .get(
      ADMIN_API_PATHS.WORKSPACE_BILLING,
      reading(slots, ({ db, id, ports, now }) =>
        adminWorkspaceBilling(db, ports?.billing ?? null, adminIdOf(id), now),
      ),
    )
    .get(
      ADMIN_API_PATHS.DOMAINS,
      reading(slots, ({ db, query, now }) => adminDomains(db, adminDomainsInput(query, now))),
    )
    .get(
      ADMIN_API_PATHS.DOMAIN_MAILBOXES,
      reading(slots, ({ db, query, id, now }) =>
        adminMailboxes(db, adminIdOf(id), adminMailboxesInput(query, now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.DOMAIN_MAILBOX,
      reading(slots, ({ db, id, params }) =>
        adminMailbox(db, adminIdOf(id), params.address ?? ''),
      ),
    )
    .get(
      ADMIN_API_PATHS.DOMAIN_RECEIVED,
      reading(slots, ({ db, query, id, now }) =>
        adminReceived(db, adminIdOf(id), adminReceivedInput(query, now)),
      ),
    )
    .get(
      ADMIN_API_PATHS.DOMAIN,
      reading(slots, ({ db, id, now }) => adminDomain(db, adminIdOf(id), now)),
    )
    .get(
      ADMIN_API_PATHS.VISITS_SUMMARY,
      reading(slots, ({ db, query, now }) => adminVisitsSummary(db, adminPeriodOf(query, now))),
    )
    .get(
      ADMIN_API_PATHS.VISIT,
      reading(slots, ({ db, id }) => adminVisit(db, adminIdOf(id))),
    )
    .get(
      ADMIN_API_PATHS.VISITS,
      reading(slots, ({ db, query, now }) => adminVisits(db, adminVisitsInput(query, now))),
    )
    .get(
      ADMIN_API_PATHS.ACTIVITY,
      reading(slots, ({ db, id }) => adminActivityEvent(db, adminIdOf(id))),
    )
    .all('*', (c) => refusedWith(c, ADMIN_ERROR_CODES.ADMIN_NOT_FOUND))
    .notFound(unmatched)
    .onError((error, c) => {
      log.error(ADMIN_LOG_EVENTS.HANDLER_THREW, {
        method: c.req.method,
        path: c.req.path,
        error: error instanceof Error ? error.message : String(error),
      })
      return refusedWith(c, ADMIN_ERROR_CODES.ADMIN_FAILED)
    })
