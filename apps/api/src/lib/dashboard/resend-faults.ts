import {
  DASHBOARD_RESEND_ERROR_STATUS,
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_FAULT_STATUS,
  DASHBOARD_RESEND_FIELD_NAMES,
  DASHBOARD_RESEND_FIELD_START,
  DASHBOARD_RESEND_FIELD_STARTS,
  DASHBOARD_RESEND_FIELD_WORD,
  DASHBOARD_RESEND_KIND_ERRORS,
  DASHBOARD_RESEND_REFUSAL_ERRORS,
  DASHBOARD_RESEND_REFUSAL_STATUS,
} from '#api/constants/dashboard-resend'
import {
  DASHBOARD_RESEND_GONE,
  DASHBOARD_RESEND_GONE_LABEL,
  DASHBOARD_RESEND_GONE_SHAPE,
} from '#api/constants/dashboard-resend-inboxes'
import { DASHBOARD_ERROR_CODES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { dashboardErrorOf, keyRefusalOf } from '#api/lib/dashboard/errors'
import { listedMethod } from '#api/lib/dashboard/method'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardResendFault,
  DashboardResendRequest,
  DashboardResendRoute,
} from '#api/types/interfaces/dashboard-resend'
import type { DashboardResendErrorName } from '#api/types/types/dashboard-resend'
import type { DashboardHttpMethod } from '#api/types/types/dashboard-sets'
import type { z, ZodTypeAny } from 'zod'

export class DashboardResendError extends Error {
  readonly fault: DashboardResendErrorName

  constructor(fault: DashboardResendErrorName, message: string) {
    super(message)
    this.name = 'DashboardResendError'
    this.fault = fault
  }
}

export class DashboardResendMade {
  readonly body: object

  constructor(body: object) {
    this.body = body
  }
}

export const resendFault = (fault: DashboardResendErrorName, message: string): DashboardResendError =>
  new DashboardResendError(fault, message)

export const resendWords = (message: string): string =>
  message
    .replace(
      DASHBOARD_RESEND_GONE_SHAPE,
      (whole: string, what: string) => DASHBOARD_RESEND_GONE[what] ?? whole,
    )
    .replace(
      DASHBOARD_RESEND_FIELD_START,
      (name: string) => DASHBOARD_RESEND_FIELD_STARTS[name] ?? name,
    )
    .replace(
      DASHBOARD_RESEND_FIELD_WORD,
      (name: string) => DASHBOARD_RESEND_FIELD_NAMES[name] ?? name,
    )

export const resendFaultOf = (cause: unknown, credentialed: boolean): DashboardResendFault => {
  if (cause instanceof DashboardResendError) {
    return {
      statusCode: DASHBOARD_RESEND_ERROR_STATUS[cause.fault] ?? DASHBOARD_RESEND_FAULT_STATUS,
      name: cause.fault,
      message: cause.message,
    }
  }
  const error = keyRefusalOf(dashboardErrorOf(cause), credentialed)
  const refusal = valuesOf(DASHBOARD_REFUSALS).find((code) => code === error.code)
  const named = refusal ? DASHBOARD_RESEND_REFUSAL_ERRORS[refusal] : undefined
  const name =
    named ??
    (error.kind === DASHBOARD_ERROR_CODES.UNAUTHORIZED && !credentialed
      ? DASHBOARD_RESEND_ERRORS.MISSING_API_KEY
      : DASHBOARD_RESEND_KIND_ERRORS[error.kind])
  const status = refusal ? DASHBOARD_RESEND_REFUSAL_STATUS[refusal] : undefined
  return {
    statusCode: status ?? DASHBOARD_RESEND_ERROR_STATUS[name] ?? error.status,
    name,
    message:
      refusal === DASHBOARD_REFUSALS.LABEL_MISSING
        ? DASHBOARD_RESEND_GONE_LABEL
        : resendWords(error.message),
  }
}

export const resendRoute = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  verb: DashboardHttpMethod,
  path: string,
  method: DashboardMethod<Input, Output>,
  answer: (
    request: DashboardResendRequest,
    call: (
      input: unknown,
      run?: DashboardMethod<Input, Output>['run'],
    ) => Promise<z.output<Output>>,
  ) => Promise<unknown>,
): DashboardResendRoute => ({
  verb,
  path,
  method: listedMethod(method),
  answer: (request, call) =>
    answer(
      request,
      (input, run) => call(input, run as DashboardMethod['run']) as Promise<z.output<Output>>,
    ),
})
