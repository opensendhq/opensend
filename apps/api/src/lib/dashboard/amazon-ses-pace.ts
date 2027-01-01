import {
  AMAZON_SES_ACCOUNT_TTL_MS,
  AMAZON_SES_CODES,
  AMAZON_SES_LANE_SECONDS,
  AMAZON_SES_LANES_MAX,
  AMAZON_SES_LANES_MIN,
  AMAZON_SES_PROBATION,
  AMAZON_SES_PROBE_TIMEOUT_MS,
  AMAZON_SES_RESERVE_SHARE,
  AMAZON_SES_RESERVED,
  AMAZON_SES_ROOM_SECONDS,
  AMAZON_SES_SHUTDOWN,
  AMAZON_SES_SUSPENDED,
  AMAZON_SES_TURN_MAX_MS,
} from '#api/constants/amazon-ses'
import { AWS_CODES, AWS_METHODS } from '#api/constants/aws'
import { DASHBOARD_SERVICE_ROOM_ENDLESS } from '#api/constants/dashboard-service-sends'
import { SECOND_MS } from '#api/constants/generals'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesReasonOf } from '#api/lib/dashboard/amazon-ses-failures'
import { amazonSesAccount } from '#api/lib/dashboard/amazon-ses-shapes'
import { begun } from '#api/lib/dashboard/ask-once'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import type {
  AmazonSesAccount,
  AmazonSesPace,
  AmazonSesPaceState,
  DashboardAmazonSesTools,
} from '#api/types/interfaces/amazon-ses'
import type { DashboardServiceRoom } from '#api/types/interfaces/dashboard'
import type { AwsAsk } from '#api/types/types/aws'

export const amazonSesAccountRead = async (ask: AwsAsk, at: number): Promise<AmazonSesAccount> => {
  const told = amazonSesAccount.parse(
    await awsRest(ask, {
      method: AWS_METHODS.GET,
      path: AMAZON_SES_API_PATHS.ACCOUNT,
      needs: 'ses:GetAccount',
      timeoutMs: AMAZON_SES_PROBE_TIMEOUT_MS,
    }),
  )
  const { Max24HourSend, MaxSendRate, SentLast24Hours } = told.SendQuota
  return {
    at,
    suspended: told.EnforcementStatus === AMAZON_SES_SHUTDOWN || !told.SendingEnabled,
    probation: told.EnforcementStatus === AMAZON_SES_PROBATION,
    production: told.ProductionAccessEnabled,
    dayMax: Max24HourSend,
    daySent: SentLast24Hours,
    rate: MaxSendRate,
  }
}

const noneLeft = (waitsFor: string): DashboardServiceRoom => ({ left: 0, waitsFor })

export const amazonSesPace = (
  ask: AwsAsk,
  { now, wait }: DashboardAmazonSesTools,
): AmazonSesPace => {
  const state: AmazonSesPaceState = {
    at: Number.NEGATIVE_INFINITY,
    account: null,
    asking: null,
    askedAt: Number.NEGATIVE_INFINITY,
    shut: null,
    sent: 0,
    next: 0,
    until: 0,
  }

  const moment = (): number => {
    const at = now()
    const setBack = Math.max(0, state.at - at)
    state.askedAt -= setBack
    state.next -= setBack
    state.until -= setBack
    state.at = at
    return at
  }

  const asked = async (): Promise<AmazonSesAccount | null> => {
    try {
      state.account = await amazonSesAccountRead(ask, moment())
      state.shut = null
      state.sent = 0
    } catch (error) {
      const { code, message, unreachable } = awsFailureOf(error)
      state.shut = unreachable || code === AWS_CODES.KEY_REFUSED ? message : null
    }
    state.asking = null
    return state.account
  }

  const isOld = (): boolean => moment() - state.askedAt >= AMAZON_SES_ACCOUNT_TTL_MS

  const accountOf = async (fresh?: boolean): Promise<AmazonSesAccount | null> => {
    if (fresh || isOld()) {
      state.askedAt = moment()
      state.asking ??= begun(asked())
    }
    return state.asking && (fresh || !state.account) ? state.asking : state.account
  }

  return {
    account: accountOf,
    reaches: async () => {
      await accountOf(true)
      return state.shut === null
    },
    turn: async (recipients) => {
      const rate = (await accountOf())?.rate ?? 0
      const at = moment()
      const start = Math.max(at, state.next)
      if (rate > 0 && start - at > AMAZON_SES_TURN_MAX_MS) return false
      if (rate > 0) state.next = start + Math.ceil((recipients * SECOND_MS) / rate)
      state.sent += recipients
      if (rate > 0 && start > at) await wait(start - at)
      return true
    },
    room: async () => {
      if (moment() < state.until) return noneLeft(amazonSesReasonOf(AMAZON_SES_CODES.QUOTA))
      const account = await accountOf(isOld())
      if (state.shut !== null) return noneLeft(state.shut)
      if (!account) return DASHBOARD_SERVICE_ROOM_ENDLESS
      const { suspended, dayMax, daySent, rate } = account
      if (suspended) return noneLeft(AMAZON_SES_SUSPENDED)
      const daily =
        dayMax > 0
          ? dayMax * (1 - AMAZON_SES_RESERVE_SHARE) - daySent - state.sent
          : Number.POSITIVE_INFINITY
      const paced = rate > 0 ? rate * AMAZON_SES_ROOM_SECONDS : Number.POSITIVE_INFINITY
      const left = Math.floor(Math.min(daily, paced))
      return left < 1 ? noneLeft(AMAZON_SES_RESERVED) : { left, waitsFor: '' }
    },
    lanes: async () => {
      const wanted = Math.ceil(((await accountOf())?.rate ?? 0) * AMAZON_SES_LANE_SECONDS)
      return Math.min(AMAZON_SES_LANES_MAX, Math.max(AMAZON_SES_LANES_MIN, wanted))
    },
    hold: (until) => {
      state.until = until
    },
    heldUntil: () => {
      moment()
      return state.until
    },
  }
}
