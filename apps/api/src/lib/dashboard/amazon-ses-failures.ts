import {
  AMAZON_SES_CODE_JOIN,
  AMAZON_SES_EXISTS,
  AMAZON_SES_REASONS,
  AMAZON_SES_SAID,
  AMAZON_SES_SPREAD_WAITS_MS,
} from '#api/constants/amazon-ses'
import { DASHBOARD_PLATFORM_UNREACHABLE } from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { AwsFailure, awsFailureOf, awsReasonOf } from '#api/lib/dashboard/aws-client'
import { DashboardError, refused, refusedBecause } from '#api/lib/dashboard/errors'
import type { DashboardAmazonSesTools } from '#api/types/interfaces/amazon-ses'
import type { DashboardServiceFailure } from '#api/types/interfaces/dashboard-service-link'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'

export const amazonSesReasonOf = (code: string): string => {
  const [kind, ...said] = code.split(AMAZON_SES_CODE_JOIN)
  if (kind === AMAZON_SES_SAID) return said.join(AMAZON_SES_CODE_JOIN)
  return AMAZON_SES_REASONS[code] ?? awsReasonOf(code)
}

export const amazonSesRefusal = (code: string): AwsFailure =>
  new AwsFailure({ status: null, code, message: amazonSesReasonOf(code), retryAfter: null })

export const amazonSesLinkFailureOf = (error: unknown): DashboardServiceFailure => {
  const { message, unreachable } = awsFailureOf(error)
  return {
    code: unreachable
      ? DASHBOARD_PLATFORM_UNREACHABLE
      : [AMAZON_SES_SAID, message].join(AMAZON_SES_CODE_JOIN),
    message,
    unreachable,
  }
}

export const amazonSesRefused = (error: unknown, refusal: DashboardRefusal): DashboardError => {
  if (error instanceof DashboardError) return error
  const { message, unreachable } = awsFailureOf(error)
  return unreachable
    ? refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)
    : refusedBecause(refusal, message)
}

export const amazonSesMade = async (work: () => Promise<unknown>): Promise<boolean> => {
  try {
    await work()
    return true
  } catch (error) {
    if (AMAZON_SES_EXISTS.includes(awsFailureOf(error).code)) return false
    throw error
  }
}

export const amazonSesGone = async (work: () => Promise<unknown>): Promise<void> => {
  try {
    await work()
  } catch (error) {
    if (!awsFailureOf(error).missing) throw error
  }
}

export const amazonSesSpread = async <Answer>(
  wait: DashboardAmazonSesTools['wait'],
  codes: readonly string[],
  work: () => Promise<Answer>,
  waits: readonly number[] = AMAZON_SES_SPREAD_WAITS_MS,
): Promise<Answer> => {
  for (const pause of waits) {
    try {
      return await work()
    } catch (error) {
      if (!codes.includes(awsFailureOf(error).code)) throw error
      await wait(pause)
    }
  }
  return work()
}
