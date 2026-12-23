import {
  DASHBOARD_SUPPORT_ADDRESS_KIND,
  DASHBOARD_SUPPORT_EMAIL_MAX,
  DASHBOARD_SUPPORT_EVERYONE_KIND,
  DASHBOARD_SUPPORT_MESSAGE_MAX,
  DASHBOARD_SUPPORT_MESSAGE_MIN,
  DASHBOARD_SUPPORT_NAME_MAX,
  DASHBOARD_SUPPORT_NETWORK_KIND,
  DASHBOARD_SUPPORT_OFF,
  DASHBOARD_SUPPORT_PER_ADDRESS,
  DASHBOARD_SUPPORT_PER_NETWORK,
  DASHBOARD_SUPPORT_PER_WINDOW,
  DASHBOARD_SUPPORT_TOPICS,
  DASHBOARD_SUPPORT_WINDOW_MS,
  dashboardSupportSubject,
  dashboardSupportText,
} from '#api/constants/dashboard-support'
import type {
  DashboardSupportInput,
  DashboardSupportOptions,
  DashboardSupportSent,
  DashboardSupportThrottle,
} from '#api/types/interfaces/dashboard-support'
import { DASHBOARD_CLIENT_ADDRESS_HEADER, DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_BOT_CHECK_OUTCOMES, DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import { clientNetworkOf } from '#api/lib/client-network'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { DASHBOARD_BOT_CHECK_HEADER } from '#api/constants/dashboard-auth'
import { DASHBOARD_ASK_SPACES } from '#api/constants/dashboard-ask'
import { refused } from '#api/lib/dashboard/errors'
import { z } from 'zod'

const onOneLine = (value: string): string => value.replace(DASHBOARD_ASK_SPACES, ' ').trim()

export const supportInput = z.object({
  name: z.string().transform(onOneLine).pipe(z.string().min(1).max(DASHBOARD_SUPPORT_NAME_MAX)),
  email: z.string().trim().toLowerCase().max(DASHBOARD_SUPPORT_EMAIL_MAX).email(),
  topic: z.nativeEnum({ ...DASHBOARD_SUPPORT_TOPICS }),
  message: z.string().trim().min(DASHBOARD_SUPPORT_MESSAGE_MIN).max(DASHBOARD_SUPPORT_MESSAGE_MAX),
  leaveBlank: z.string().max(DASHBOARD_SUPPORT_NAME_MAX).optional(),
})

export const supportOptions = (ports: DashboardPorts): DashboardSupportOptions =>
  ports.mail && ports.support
    ? { open: true, email: ports.support, botCheck: ports.botCheck?.siteKey ?? null }
    : { ...DASHBOARD_SUPPORT_OFF, email: ports.support }

const admitted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  input: DashboardSupportInput,
  request: Request,
): Promise<boolean> => {
  const throttles: DashboardSupportThrottle[] = [
    {
      kind: DASHBOARD_SUPPORT_NETWORK_KIND,
      subject: clientNetworkOf(request),
      most: DASHBOARD_SUPPORT_PER_NETWORK,
    },
    {
      kind: DASHBOARD_SUPPORT_ADDRESS_KIND,
      subject: input.email,
      most: DASHBOARD_SUPPORT_PER_ADDRESS,
    },
    {
      kind: DASHBOARD_SUPPORT_EVERYONE_KIND,
      subject: DASHBOARD_GLOBAL_SCOPE,
      most: DASHBOARD_SUPPORT_PER_WINDOW,
    },
  ]
  for (const throttle of throttles) {
    const counted = await countedWithin(
      store,
      ports,
      throttle.kind,
      throttle.subject,
      DASHBOARD_SUPPORT_WINDOW_MS,
    )
    if (counted > throttle.most) return false
  }
  return true
}

export const supportSend = async (
  store: DashboardStore,
  ports: DashboardPorts,
  input: DashboardSupportInput,
  request: Request,
): Promise<DashboardSupportSent> => {
  if (!ports.mail || !ports.support) throw refused(DASHBOARD_REFUSALS.SUPPORT_OFF)
  if (input.leaveBlank) throw refused(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
  if (ports.botCheck) {
    const outcome = await ports.botCheck.passes(
      request.headers.get(DASHBOARD_BOT_CHECK_HEADER) ?? '',
      request.headers.get(DASHBOARD_CLIENT_ADDRESS_HEADER),
    )
    if (outcome === DASHBOARD_BOT_CHECK_OUTCOMES.REFUSED) {
      throw refused(DASHBOARD_REFUSALS.SUPPORT_REFUSED)
    }
  }
  if (!(await admitted(store, ports, input, request))) {
    throw refused(DASHBOARD_REFUSALS.SUPPORT_BUSY)
  }
  const sent = await ports.mail({
    to: ports.support,
    replyTo: input.email,
    subject: dashboardSupportSubject(input),
    text: dashboardSupportText(input),
  })
  if (!sent.accepted) throw refused(DASHBOARD_REFUSALS.SUPPORT_UNDELIVERED)
  return { sent: true }
}
