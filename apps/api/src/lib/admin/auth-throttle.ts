import {
  ADMIN_CODE_ANSWER_FLOOR_MS,
  ADMIN_CODE_THROTTLES,
  ADMIN_GUESS_THROTTLES,
  ADMIN_GUESSES_PER_ADDRESS,
  ADMIN_GUESSES_PER_NETWORK,
  ADMIN_THROTTLE_KEPT_WINDOWS,
} from '#api/constants/admin'
import {
  DASHBOARD_CODE_WINDOW_MS,
  DASHBOARD_CODES_PER_NETWORK,
  DASHBOARD_CODES_PER_WINDOW,
} from '#api/constants/dashboard'
import { adminAuthCodeCaps } from '#api/db/admin-auth-schema'
import { networkOf } from '#api/lib/dashboard/auth-throttle'
import type { AdminDatabase } from '#api/types/types/admin'
import { lt, sql } from 'drizzle-orm'

const counted = async (
  database: AdminDatabase,
  kind: string,
  subject: string,
  now: number,
): Promise<number> => {
  const window = Math.floor(now / DASHBOARD_CODE_WINDOW_MS)
  const [row] = await database
    .insert(adminAuthCodeCaps)
    .values({ id: `${kind}:${subject}:${window}`, count: 1, updatedAt: now })
    .onConflictDoUpdate({
      target: adminAuthCodeCaps.id,
      set: { count: sql`${adminAuthCodeCaps.count} + 1`, updatedAt: now },
    })
    .returning({ count: adminAuthCodeCaps.count })
  await database
    .delete(adminAuthCodeCaps)
    .where(
      lt(adminAuthCodeCaps.updatedAt, now - ADMIN_THROTTLE_KEPT_WINDOWS * DASHBOARD_CODE_WINDOW_MS),
    )
  return row?.count ?? Number.POSITIVE_INFINITY
}

export const adminCodeAdmitted = async (
  database: AdminDatabase,
  email: string,
  request: Request,
): Promise<boolean> => {
  const now = Date.now()
  const fromNetwork = await counted(
    database,
    ADMIN_CODE_THROTTLES.NETWORK,
    networkOf(request),
    now,
  )
  if (fromNetwork > DASHBOARD_CODES_PER_NETWORK) return false
  const forAddress = await counted(database, ADMIN_CODE_THROTTLES.EMAIL, email, now)
  return forAddress <= DASHBOARD_CODES_PER_WINDOW
}

export const adminGuessAdmitted = async (
  database: AdminDatabase,
  email: string,
  request: Request,
): Promise<boolean> => {
  const now = Date.now()
  const fromNetwork = await counted(
    database,
    ADMIN_GUESS_THROTTLES.NETWORK,
    networkOf(request),
    now,
  )
  if (fromNetwork > ADMIN_GUESSES_PER_NETWORK) return false
  const forAddress = await counted(database, ADMIN_GUESS_THROTTLES.EMAIL, email, now)
  return forAddress <= ADMIN_GUESSES_PER_ADDRESS
}

export const adminAnswerWait = (started: number, now: number): number =>
  Math.max(0, ADMIN_CODE_ANSWER_FLOOR_MS - (now - started))
