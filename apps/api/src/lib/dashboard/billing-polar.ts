import {
  DASHBOARD_BILLING_CANCELED_EVENT,
  DASHBOARD_BILLING_ENDED_EVENT,
  DASHBOARD_BILLING_ENDED_STATUSES,
  DASHBOARD_BILLING_EVENT_PREFIX,
  DASHBOARD_BILLING_PRODUCTS,
  DASHBOARD_BILLING_SERVERS,
  DASHBOARD_BILLING_ID_HEADER,
  DASHBOARD_BILLING_INVOICE_LIMIT,
  DASHBOARD_BILLING_LIVE_STATUSES,
  DASHBOARD_BILLING_MISSING_STATUS,
  DASHBOARD_BILLING_PENDING_STATUSES,
  DASHBOARD_BILLING_MS_PER_SECOND,
  DASHBOARD_BILLING_ORDER_KEYS,
  DASHBOARD_BILLING_OVERDUE_STATUS,
  DASHBOARD_BILLING_SIGN,
  DASHBOARD_BILLING_SIGN_USES,
  DASHBOARD_BILLING_SIGNATURE_HEADER,
  DASHBOARD_BILLING_SIGNATURE_VERSION,
  DASHBOARD_BILLING_TIME_HEADER,
  DASHBOARD_BILLING_TIMEOUT_MS,
  DASHBOARD_BILLING_TOLERANCE_S,
  DASHBOARD_BILLING_UNCANCELED_EVENT,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_LOG_SCOPE, DASHBOARD_WEBHOOK_SECRET_PREFIX } from '#api/constants/dashboard'
import { DASHBOARD_BILLING_INTERVALS, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import { sameText } from '#api/lib/dashboard/seal'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingOrder,
  DashboardBillingPort,
  DashboardBillingReading,
  DashboardCheckoutRequest,
  DashboardEnv,
  DashboardPlanNext,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingEnvelope,
  DashboardBillingProduct,
  DashboardBillingSubscription,
} from '#api/types/interfaces/dashboard-billing'
import type { DashboardPolar } from '#api/types/types/dashboard-billing'
import type {
  DashboardBillingInterval,
  DashboardPlanId,
} from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

const base64Of = (bytes: ArrayBuffer): string => btoa(String.fromCharCode(...new Uint8Array(bytes)))

const signingKeysOf = (secret: string): BufferSource[] => {
  const whole = new TextEncoder().encode(secret)
  const encoded = secret.startsWith(DASHBOARD_WEBHOOK_SECRET_PREFIX)
    ? secret.slice(DASHBOARD_WEBHOOK_SECRET_PREFIX.length)
    : secret
  try {
    const decoded = Uint8Array.from(atob(encoded), (letter) => letter.charCodeAt(0))
    return decoded.length ? [decoded, whole] : [whole]
  } catch {
    return [whole]
  }
}

const signatureOf = async (
  secret: BufferSource,
  id: string,
  seconds: string,
  raw: string,
): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    secret,
    DASHBOARD_BILLING_SIGN,
    false,
    DASHBOARD_BILLING_SIGN_USES,
  )
  const signed = await crypto.subtle.sign(
    DASHBOARD_BILLING_SIGN.name,
    key,
    new TextEncoder().encode(`${id}.${seconds}.${raw}`),
  )
  return `${DASHBOARD_BILLING_SIGNATURE_VERSION},${base64Of(signed)}`
}

const signedBy = async (secret: string, raw: string, headers: Headers): Promise<boolean> => {
  const id = headers.get(DASHBOARD_BILLING_ID_HEADER) ?? ''
  const seconds = headers.get(DASHBOARD_BILLING_TIME_HEADER) ?? ''
  const given = (headers.get(DASHBOARD_BILLING_SIGNATURE_HEADER) ?? '').split(' ')
  const drift = Math.abs(Date.now() / DASHBOARD_BILLING_MS_PER_SECOND - Number(seconds))
  if (!secret || !id || !Number.isFinite(drift) || drift > DASHBOARD_BILLING_TOLERANCE_S) {
    return false
  }
  const expected = await Promise.all(
    signingKeysOf(secret).map((key) => signatureOf(key, id, seconds, raw)),
  )
  return given.some((signature) => expected.some((wanted) => sameText(signature, wanted)))
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '')

const orderMetadata = (order: DashboardBillingOrder | undefined): Record<string, string> =>
  order
    ? {
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_USER_ID]: order.userId,
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_MEMBER_ID]: order.memberId,
        [DASHBOARD_BILLING_ORDER_KEYS.ORDER_NAME]: order.name,
      }
    : {}

const orderOfMetadata = (
  metadata: Record<string, unknown> | null | undefined,
): DashboardBillingOrder | null => {
  const userId = textOf(metadata?.[DASHBOARD_BILLING_ORDER_KEYS.ORDER_USER_ID])
  const memberId = textOf(metadata?.[DASHBOARD_BILLING_ORDER_KEYS.ORDER_MEMBER_ID])
  const name = textOf(metadata?.[DASHBOARD_BILLING_ORDER_KEYS.ORDER_NAME])
  return userId && memberId && name ? { userId, memberId, name } : null
}

const missing = (cause: unknown): boolean =>
  cause instanceof Error &&
  'statusCode' in cause &&
  cause.statusCode === DASHBOARD_BILLING_MISSING_STATUS

const customerThere = async (polar: DashboardPolar, workspaceId: string): Promise<boolean> => {
  try {
    await polar.customers.getExternal(workspaceId)
    return true
  } catch (cause) {
    if (missing(cause)) return false
    throw cause
  }
}

const customerReady = async (
  polar: DashboardPolar,
  { workspaceId, email, name }: DashboardCheckoutRequest,
): Promise<void> => {
  if (!email) return
  const known = await polar.customers.list({ email, limit: 1 })
  const ours = known.items.every((customer) => customer.external_id === workspaceId)
  if (ours || (await customerThere(polar, workspaceId))) return
  await polar.customers.create({
    type: 'team',
    external_id: workspaceId,
    ...(name ? { name } : {}),
    owner: { email },
  })
}

export const polarBilling = (env: DashboardEnv): DashboardBillingPort | null => {
  const accessToken = (env.POLAR_ACCESS_TOKEN ?? '').trim()
  if (!accessToken) return null

  const sold: DashboardBillingProduct[] = DASHBOARD_BILLING_PRODUCTS.map((product) => ({
    productId: (env[product.env] ?? '').trim(),
    planId: product.planId,
    interval: product.interval,
  })).filter((product) => product.productId !== '')
  const productIdOf = (planId: DashboardPlanId, interval: DashboardBillingInterval): string =>
    sold.find((product) => product.planId === planId && product.interval === interval)
      ?.productId ?? ''
  let held: Promise<DashboardPolar> | null = null

  const client = (): Promise<DashboardPolar> => {
    held ??= import('@polar-sh/sdk/2026-10').then(({ createPolar }) =>
      createPolar({
        accessToken,
        environment:
          (env.POLAR_SERVER ?? '').trim() === DASHBOARD_BILLING_SERVERS.SANDBOX
            ? DASHBOARD_BILLING_SERVERS.SANDBOX
            : DASHBOARD_BILLING_SERVERS.PRODUCTION,
        timeout: DASHBOARD_BILLING_TIMEOUT_MS / DASHBOARD_BILLING_MS_PER_SECOND,
        eventQueue: null,
      }),
    )
    return held
  }

  const productOf = (productId: string): DashboardBillingProduct | null =>
    sold.find((product) => product.productId === productId) ?? null

  const nextOf = (data: DashboardBillingSubscription): DashboardPlanNext | null => {
    const pending = data.pending_update ?? data.pendingUpdate
    const product = productOf(textOf(pending?.product_id ?? pending?.productId))
    const startsAt = Date.parse(textOf(pending?.applies_at ?? pending?.appliesAt))
    if (!product || !Number.isFinite(startsAt)) return null
    return { planId: product.planId, interval: product.interval, startsAt }
  }

  const asked = async <Answer>(ask: (polar: DashboardPolar) => Promise<Answer>): Promise<Answer> => {
    try {
      return await ask(await client())
    } catch {
      throw refused(DASHBOARD_REFUSALS.BILLING_UNREACHABLE)
    }
  }

  return {
    sold: (planId, interval = DASHBOARD_BILLING_INTERVALS.MONTH) =>
      productIdOf(planId, interval) !== '',
    checkout: (request) =>
      asked(async (polar) => {
        await customerReady(polar, request)
        const checkout = await polar.checkouts.create({
          products: [productIdOf(request.planId, request.interval)],
          external_customer_id: request.workspaceId,
          ...(request.email ? { customer_email: request.email } : {}),
          ...(request.name ? { customer_name: request.name } : {}),
          success_url: request.returnUrl,
          return_url: request.returnUrl,
          metadata: {
            workspaceId: request.workspaceId,
            planId: request.planId,
            interval: request.interval,
            ...orderMetadata(request.order),
          },
        })
        return checkout.url
      }),
    portal: (workspaceId, returnUrl) =>
      asked(async (polar) => {
        const session = await polar.customerSessions.create({
          external_customer_id: workspaceId,
          return_url: returnUrl,
        })
        return session.customer_portal_url
      }),
    invoices: (workspaceId) =>
      asked(async (polar) => {
        const page = await polar.orders.list({
          external_customer_id: workspaceId,
          page: 1,
          limit: DASHBOARD_BILLING_INVOICE_LIMIT,
        })
        return page.items.map((order) => ({
          id: order.id,
          number: order.invoice_number ?? '',
          createdAt: Date.parse(order.created_at),
          amountCents: order.total_amount,
          currency: order.currency,
          paid: order.paid,
          product: order.product?.name ?? '',
        }))
      }),
    read: async (raw, headers): Promise<DashboardBillingReading> => {
      if (!(await signedBy(env.POLAR_WEBHOOK_SECRET ?? '', raw, headers))) {
        return { verified: false, change: null }
      }
      let envelope: DashboardBillingEnvelope
      try {
        envelope = JSON.parse(raw) as DashboardBillingEnvelope
      } catch {
        return { verified: true, change: null }
      }
      const type = textOf(envelope.type)
      const data: DashboardBillingSubscription = envelope.data ?? {}
      const workspaceId =
        textOf(data.metadata?.workspaceId) ||
        textOf(data.customer?.external_id ?? data.customer?.externalId)
      const productId = textOf(data.product_id ?? data.productId)
      const product = productOf(productId)
      const status = textOf(data.status)
      const told =
        type.startsWith(DASHBOARD_BILLING_EVENT_PREFIX) &&
        !DASHBOARD_BILLING_PENDING_STATUSES.includes(status)
      if (told && !product) log.warn('billing_product_unknown', { type, productId, workspaceId })
      if (!told || !workspaceId || !product) return { verified: true, change: null }
      const subscriptionId = textOf(data.id)
      const toldAt = Date.parse(textOf(envelope.timestamp))
      const ends = Date.parse(textOf(data.current_period_end ?? data.currentPeriodEnd))
      const ended =
        type === DASHBOARD_BILLING_ENDED_EVENT || DASHBOARD_BILLING_ENDED_STATUSES.includes(status)
      const flagged = data.cancel_at_period_end ?? data.cancelAtPeriodEnd
      const cancels =
        type === DASHBOARD_BILLING_CANCELED_EVENT
          ? true
          : type === DASHBOARD_BILLING_UNCANCELED_EVENT
            ? false
            : typeof flagged === 'boolean'
              ? flagged
              : undefined
      const order = orderOfMetadata(data.metadata)
      return {
        verified: true,
        change: {
          workspaceId,
          ...(subscriptionId ? { subscriptionId } : {}),
          ...(Number.isFinite(toldAt) ? { toldAt } : {}),
          planId: product.planId,
          interval: product.interval,
          active: !ended && DASHBOARD_BILLING_LIVE_STATUSES.includes(status),
          ended,
          overdue: status === DASHBOARD_BILLING_OVERDUE_STATUS,
          ...(cancels === undefined ? {} : { cancels }),
          next: nextOf(data),
          renewsAt: Number.isFinite(ends) ? ends : null,
          ...(order ? { order } : {}),
        },
      }
    },
  }
}
