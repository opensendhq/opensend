import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_RESEND_CAPABILITIES,
  DASHBOARD_RESEND_DKIM_HOST,
  DASHBOARD_RESEND_DOMAIN_LATER,
  DASHBOARD_RESEND_PERMISSIONS,
  DASHBOARD_RESEND_RECORD_KINDS,
} from '#api/constants/dashboard-resend'
import {
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_OBJECTS,
} from '#api/constants/dashboard-sets'
import { apiKeysCreate, apiKeysList, apiKeysRemove } from '#api/lib/dashboard/api-keys'
import {
  domainsCreate,
  domainsGet,
  domainsList,
  domainsRemove,
  domainsUpdate,
  domainsVerify,
} from '#api/lib/dashboard/domains'
import { resendRoute } from '#api/lib/dashboard/resend-faults'
import {
  resendBody,
  resendFilled,
  resendGone,
  resendListed,
  resendPaging,
  resendRefusedFields,
} from '#api/lib/dashboard/resend-shared'
import type { apiKeyView, domainRecordView, domainView } from '#api/lib/dashboard/schemas'
import type { DashboardResendRoute } from '#api/types/interfaces/dashboard-resend'
import type { z } from 'zod'

const recordOf = (record: z.output<typeof domainRecordView>): Record<string, unknown> => ({
  record: record.host.includes(DASHBOARD_RESEND_DKIM_HOST)
    ? DASHBOARD_RESEND_RECORD_KINDS.DKIM
    : DASHBOARD_RESEND_RECORD_KINDS.SPF,
  name: record.host,
  type: record.type,
  ttl: record.ttl,
  status: record.status,
  value: record.value,
  ...(record.priority === null ? {} : { priority: record.priority }),
})

const domainItemOf = (domain: z.output<typeof domainView>): Record<string, unknown> => ({
  id: domain.id,
  name: domain.name,
  status: domain.status,
  created_at: domain.createdAt,
  region: domain.region,
  capabilities: DASHBOARD_RESEND_CAPABILITIES,
})

const domainOf = (domain: z.output<typeof domainView>): Record<string, unknown> => ({
  ...domainItemOf(domain),
  open_tracking: domain.openTracking,
  click_tracking: domain.clickTracking,
  records: domain.records.map(recordOf),
})

const domainRef = (id: string): Record<string, unknown> => ({ object: DASHBOARD_OBJECTS.DOMAIN, id })

const keyOf = (key: z.output<typeof apiKeyView>): Record<string, unknown> => ({
  id: key.id,
  name: key.name,
  created_at: key.createdAt,
  last_used_at: key.lastUsedAt,
})

export const resendDomainRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_DOMAINS,
    domainsCreate,
    async (request, call) => {
      const body = resendBody(request)
      resendRefusedFields(body, DASHBOARD_RESEND_DOMAIN_LATER)
      return domainOf(
        await call(
          resendFilled({
            name: body.name,
            region: body.region ?? undefined,
            openTracking: body.open_tracking ?? undefined,
            clickTracking: body.click_tracking ?? undefined,
          }),
        ),
      )
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_DOMAINS,
    domainsList,
    async (request, call) => resendListed(await call(resendPaging(request)), domainItemOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_DOMAIN,
    domainsGet,
    async (request, call) => {
      const id = await request.local(DASHBOARD_IMPORT_RESOURCES.DOMAINS, request.params.id ?? '')
      return { object: DASHBOARD_OBJECTS.DOMAIN, ...domainOf(await call({ id })) }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.PATCH,
    API_PATHS.DASHBOARD_RESEND_DOMAIN,
    domainsUpdate,
    async (request, call) => {
      const body = resendBody(request)
      resendRefusedFields(body, DASHBOARD_RESEND_DOMAIN_LATER)
      const id = await request.local(DASHBOARD_IMPORT_RESOURCES.DOMAINS, request.params.id ?? '')
      const changed = await call(
        resendFilled({
          id,
          openTracking: body.open_tracking ?? undefined,
          clickTracking: body.click_tracking ?? undefined,
        }),
      )
      return domainRef(changed.id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_DOMAIN,
    domainsRemove,
    async (request, call) => {
      const id = await request.local(DASHBOARD_IMPORT_RESOURCES.DOMAINS, request.params.id ?? '')
      return resendGone(DASHBOARD_OBJECTS.DOMAIN, (await call({ id })).id)
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_DOMAIN_VERIFY,
    domainsVerify,
    async (request, call) => {
      const id = await request.local(DASHBOARD_IMPORT_RESOURCES.DOMAINS, request.params.id ?? '')
      return domainRef((await call({ id })).id)
    },
  ),
]

export const resendApiKeyRoutes = (): DashboardResendRoute[] => [
  resendRoute(
    DASHBOARD_HTTP_METHODS.POST,
    API_PATHS.DASHBOARD_RESEND_API_KEYS,
    apiKeysCreate,
    async (request, call) => {
      const body = resendBody(request)
      const domainId =
        typeof body.domain_id === 'string'
          ? await request.local(DASHBOARD_IMPORT_RESOURCES.DOMAINS, body.domain_id)
          : undefined
      const made = await call(
        resendFilled({
          name: body.name,
          access:
            typeof body.permission === 'string'
              ? (DASHBOARD_RESEND_PERMISSIONS[body.permission] ?? body.permission)
              : DASHBOARD_KEY_ACCESS.FULL,
          domainId,
        }),
      )
      return { id: made.id, token: made.token }
    },
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.GET,
    API_PATHS.DASHBOARD_RESEND_API_KEYS,
    apiKeysList,
    async (request, call) => resendListed(await call(resendPaging(request)), keyOf),
  ),
  resendRoute(
    DASHBOARD_HTTP_METHODS.DELETE,
    API_PATHS.DASHBOARD_RESEND_API_KEY,
    apiKeysRemove,
    async (request, call) =>
      resendGone(DASHBOARD_OBJECTS.API_KEY, (await call({ id: request.params.id })).id),
  ),
]
