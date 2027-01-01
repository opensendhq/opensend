import {
  DASHBOARD_ERROR_KEYS,
  DASHBOARD_ERROR_STATUS,
  DASHBOARD_ERROR_TYPES,
  DASHBOARD_FORBIDDEN_MESSAGE,
  DASHBOARD_INTERNAL_MESSAGE,
  DASHBOARD_KEY_REFUSED_MESSAGE,
  DASHBOARD_ROUTE_MISSING_MESSAGE,
  DASHBOARD_UNAUTHORIZED_MESSAGE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_DNS_WRITTEN,
  DASHBOARD_FORWARDING_NEVER,
  DASHBOARD_INBOX_NEVER,
  DASHBOARD_PLATFORM_BUSY,
  DASHBOARD_REFUSAL_DETAILS,
  DASHBOARD_SENDING_WAITS,
  dashboardDnsWriter,
  dashboardRefusalTold,
} from '#api/constants/dashboard-refusals'
import { DASHBOARD_ERROR_CODES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { inputProblemText } from '#api/lib/input-problems'
import type {
  DashboardErrorBody,
  DashboardErrorOptions,
  DashboardRefusalDetail,
} from '#api/types/interfaces/dashboard'
import type { DashboardToolFault } from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardErrorCode, DashboardRefusal } from '#api/types/types/dashboard-sets'
import type { ZodError } from 'zod'

export class DashboardError extends Error {
  readonly kind: DashboardErrorCode
  readonly code: string
  readonly messageKey: string
  readonly params: Record<string, string | number> | undefined

  constructor({ kind, code, message, messageKey, params }: DashboardErrorOptions) {
    super(message)
    this.name = 'DashboardError'
    this.kind = kind
    this.code = code
    this.messageKey = messageKey
    this.params = params
  }

  get status(): number {
    return DASHBOARD_ERROR_STATUS[this.kind]
  }
}

const plain = (kind: DashboardErrorCode, message: string): DashboardError =>
  new DashboardError({ kind, code: kind, message, messageKey: DASHBOARD_ERROR_KEYS[kind] })

export const unauthorized = (): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.UNAUTHORIZED, DASHBOARD_UNAUTHORIZED_MESSAGE)

export const keyRefusalOf = (error: DashboardError, keySent: boolean): DashboardError =>
  keySent && error.code === DASHBOARD_ERROR_CODES.UNAUTHORIZED
    ? plain(DASHBOARD_ERROR_CODES.UNAUTHORIZED, DASHBOARD_KEY_REFUSED_MESSAGE)
    : error

export const forbidden = (): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.FORBIDDEN, DASHBOARD_FORBIDDEN_MESSAGE)

export const notFound = (what: string, id: string): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.NOT_FOUND, `There is no ${what} with the id ${id}.`)

export const routeMissing = (): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.NOT_FOUND, DASHBOARD_ROUTE_MISSING_MESSAGE)

export const refusedAs = (
  refusal: DashboardRefusal,
  detail: DashboardRefusalDetail,
): DashboardError => new DashboardError({ ...detail, code: refusal })

export const refused = (refusal: DashboardRefusal): DashboardError =>
  refusedAs(refusal, DASHBOARD_REFUSAL_DETAILS[refusal])

export const refusedWith = (detail: DashboardRefusalDetail): DashboardError =>
  new DashboardError({ ...detail, code: detail.kind })

const withReason = (
  code: DashboardRefusal,
  detail: DashboardRefusalDetail,
  reason: string,
): DashboardError =>
  new DashboardError({
    ...detail,
    code,
    message: `${detail.message} ${reason}`.trim(),
    params: { reason },
  })

export const refusedBecause = (refusal: DashboardRefusal, reason: string): DashboardError =>
  withReason(refusal, DASHBOARD_REFUSAL_DETAILS[refusal], reason)

export const waitsBecause = (reason: string): DashboardError =>
  withReason(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE, DASHBOARD_SENDING_WAITS, reason)

export const busyBecause = (reason: string): DashboardError =>
  withReason(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE, DASHBOARD_PLATFORM_BUSY, reason)

export const dnsWrittenBy = (writer: string): DashboardError =>
  withReason(DASHBOARD_REFUSALS.DNS_OFF, DASHBOARD_DNS_WRITTEN, dashboardDnsWriter(writer))

export const forwardingNever = (reason: string): DashboardError =>
  withReason(DASHBOARD_REFUSALS.FORWARDING_OFF, DASHBOARD_FORWARDING_NEVER, reason)

export const inboxNever = (reason: string): DashboardError =>
  withReason(DASHBOARD_REFUSALS.INBOX_DOMAIN, DASHBOARD_INBOX_NEVER, reason)

export const invalidInput = (error: ZodError): DashboardError => {
  const [first] = error.issues
  return plain(
    DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    first ? inputProblemText(first) : DASHBOARD_INTERNAL_MESSAGE,
  )
}

export const refusedAt = (cause: DashboardError, label: string, index: number): DashboardError =>
  new DashboardError({
    kind: cause.kind,
    code: cause.code,
    message: `${label} ${index}: ${cause.message}`,
    messageKey: cause.messageKey,
    params: cause.params,
  })

export const invalidBecause = (message: string): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.VALIDATION_ERROR, message)

export const invalidFor = (messageKey: string, reason: string): DashboardError =>
  new DashboardError({
    kind: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    code: DASHBOARD_ERROR_CODES.VALIDATION_ERROR,
    message: reason,
    messageKey,
    params: { reason },
  })

export const missingBecause = (message: string): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.NOT_FOUND, message)

export const isInvalidInput = (cause: unknown): cause is DashboardError =>
  cause instanceof DashboardError && cause.kind === DASHBOARD_ERROR_CODES.VALIDATION_ERROR

export const rateLimited = (message: string): DashboardError =>
  plain(DASHBOARD_ERROR_CODES.RATE_LIMITED, message)

export const dashboardErrorOf = (error: unknown): DashboardError =>
  error instanceof DashboardError
    ? error
    : plain(DASHBOARD_ERROR_CODES.INTERNAL_ERROR, DASHBOARD_INTERNAL_MESSAGE)

export const dashboardFaultOf = (error: DashboardError): DashboardToolFault => ({
  type: DASHBOARD_ERROR_TYPES[error.kind],
  code: error.code,
  message: error.message,
})

export const dashboardErrorFrom = (fault: DashboardToolFault | null): DashboardError => {
  const refusal = valuesOf(DASHBOARD_REFUSALS).find((code) => code === fault?.code)
  if (fault && refusal) {
    const detail = dashboardRefusalTold(refusal, fault.message)
    const reason = fault.message.startsWith(detail.message)
      ? fault.message.slice(detail.message.length).trim()
      : ''
    return new DashboardError({
      ...detail,
      code: refusal,
      message: fault.message,
      params: reason ? { reason } : undefined,
    })
  }
  const kind = valuesOf(DASHBOARD_ERROR_CODES).find((code) => code === fault?.code)
  return fault && kind && kind !== DASHBOARD_ERROR_CODES.INTERNAL_ERROR
    ? plain(kind, fault.message)
    : plain(DASHBOARD_ERROR_CODES.INTERNAL_ERROR, DASHBOARD_INTERNAL_MESSAGE)
}

export const dashboardErrorBody = (error: DashboardError, requestId: string): DashboardErrorBody => ({
  error: { ...dashboardFaultOf(error), requestId },
})
