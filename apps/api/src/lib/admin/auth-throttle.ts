import {
  ADMIN_CODE_ANSWER_FLOOR_MS,
  ADMIN_DAILY_THROTTLES_LIKE,
  ADMIN_LOG_EVENTS,
  ADMIN_LOG_SCOPE,
  ADMIN_THROTTLE_KEPT_WINDOWS,
} from '#api/constants/admin'
import { ADMIN_CODE_CAPS, ADMIN_GUESS_CAPS } from '#api/constants/admin-caps'
import { DASHBOARD_CODE_WINDOW_MS } from '#api/constants/dashboard'
import { DAY_MS } from '#api/constants/generals'
import { adminAuthCodeCaps } from '#api/db/admin-auth-schema'
import { clientNetworkOf } from '#api/lib/client-network'
import { createLog } from '#api/lib/log'
import type { AdminCap } from '#api/types/interfaces/admin'
import type { AdminDatabase } from '#api/types/types/admin'
import { and, lt, notLike, or, sql } from 'drizzle-orm'

const log = createLog(ADMIN_LOG_SCOPE)

const counted = async (database: AdminDatabase, id: string, now: number): Promise<number> => {
  const [row] = await database
    .insert(adminAuthCodeCaps)
    .values({ id, count: 1, updatedAt: now })
    .onConflictDoUpdate({
      target: adminAuthCodeCaps.id,
      set: { count: sql`${adminAuthCodeCaps.count} + 1`, updatedAt: now },
    })
    .returning({ count: adminAuthCodeCaps.count })
  return row?.count ?? Number.POSITIVE_INFINITY
}

const forgetOld = async (database: AdminDatabase, now: number): Promise<void> => {
  await database
    .delete(adminAuthCodeCaps)
    .where(
      or(
        lt(adminAuthCodeCaps.updatedAt, now - ADMIN_THROTTLE_KEPT_WINDOWS * DAY_MS),
        and(
          lt(
            adminAuthCodeCaps.updatedAt,
            now - ADMIN_THROTTLE_KEPT_WINDOWS * DASHBOARD_CODE_WINDOW_MS,
          ),
          notLike(adminAuthCodeCaps.id, ADMIN_DAILY_THROTTLES_LIKE),
        ),
      ),
    )
}

const admitted = async (
  database: AdminDatabase,
  caps: AdminCap[],
  event: string,
  email: string,
  request: Request,
): Promise<boolean> => {
  const now = Date.now()
  const network = clientNetworkOf(request)
  await forgetOld(database, now)
  for (const cap of caps) {
    const subject = cap.perNetwork ? network : email
    const window = Math.floor(now / cap.windowMs)
    const count = await counted(database, `${cap.kind}:${subject}:${window}`, now)
    if (count === cap.max + 1) {
      log.error(event, { cap: cap.kind, limit: cap.max, email, network })
    }
    if (count > cap.max) return false
  }
  return true
}

export const adminCodeAdmitted = (
  database: AdminDatabase,
  email: string,
  request: Request,
): Promise<boolean> =>
  admitted(database, ADMIN_CODE_CAPS, ADMIN_LOG_EVENTS.CODE_CAPPED, email, request)

export const adminGuessAdmitted = (
  database: AdminDatabase,
  email: string,
  request: Request,
): Promise<boolean> =>
  admitted(database, ADMIN_GUESS_CAPS, ADMIN_LOG_EVENTS.GUESS_CAPPED, email, request)

export const adminAnswerWait = (started: number, now: number): number =>
  Math.max(0, ADMIN_CODE_ANSWER_FLOOR_MS - (now - started))
