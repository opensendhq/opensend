import { ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_CHANGE_KINDS,
  ADMIN_TWO_FACTOR_FIELD,
  ADMIN_USER_FIELDS,
} from '#api/constants/admin-contract'
import { ADMIN_DATA_LOG_EVENTS, ADMIN_SQL } from '#api/constants/admin-data'
import { DASHBOARD_GLOBAL_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_TWO_FACTOR_RESET_LETTER } from '#api/constants/dashboard-system-mail'
import { adminChangeId } from '#api/lib/admin/changes'
import { adminEditBodyOf } from '#api/lib/admin/edits'
import { adminUser } from '#api/lib/admin/people'
import { adminField, adminText } from '#api/lib/admin/reads'
import { adminBadInput } from '#api/lib/admin/refusal'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type { AdminPorts } from '#api/types/interfaces/admin'
import type { AdminChangeRun } from '#api/types/types/admin'

const log = createLog(ADMIN_LOG_SCOPE)

const noticeSent = async (ports: AdminPorts | null, to: string): Promise<void> => {
  if (!ports?.mail) {
    log.warn(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, { reason: 'mail_off' })
    return
  }
  const letter = await systemLetterBody(DASHBOARD_TWO_FACTOR_RESET_LETTER, systemBrandOf(ports), {})
  const sent = await ports.mail({ to, ...letter })
  if (!sent.accepted) log.error(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, { detail: sent.detail })
}

const namesPerson = (text: string, email: string): boolean =>
  adminText(adminField(adminEditBodyOf(text), ADMIN_USER_FIELDS.EMAIL)).trim().toLowerCase() ===
  email.toLowerCase()

export const adminUserTwoFactorOff: AdminChangeRun = async ({
  db,
  id,
  text,
  now,
  admin,
  ports,
  defer,
}) => {
  const body = await adminUser(db, id, now)
  if (!namesPerson(text, body.email)) throw adminBadInput(ADMIN_USER_FIELDS.EMAIL)
  if (!body.twoFactor) return { body, fields: [] }
  const fields = JSON.stringify([{ field: ADMIN_TWO_FACTOR_FIELD, from: true, to: false }])
  const results = await db.batch([
    db
      .prepare(
        `${ADMIN_SQL.CHANGE_INSERT}${ADMIN_SQL.USER_EDIT_TARGET}${ADMIN_SQL.AND}${ADMIN_SQL.USER_TWO_FACTOR_ON}${ADMIN_SQL.CLOSE}`,
      )
      .bind(adminChangeId(), now, admin.email, admin.name, ADMIN_CHANGE_KINDS.USER, id, fields, id),
    db.prepare(ADMIN_SQL.TWO_FACTOR_KEYS_DROP).bind(DASHBOARD_GLOBAL_SCOPE, id, id),
    db.prepare(ADMIN_SQL.TWO_FACTOR_MEMBERS_OFF).bind(now, id, id),
    db.prepare(ADMIN_SQL.TWO_FACTOR_PROVIDERS_DROP).bind(id, id),
    db.prepare(ADMIN_SQL.TWO_FACTOR_SESSIONS_DROP).bind(id, id),
    db.prepare(ADMIN_SQL.TWO_FACTOR_OFF).bind(now, id),
  ])
  const after = await adminUser(db, id, now)
  if (!results.at(-1)?.meta?.changes) return { body: after, fields: [] }
  defer(
    noticeSent(ports, body.email).catch((error: unknown) => {
      log.error(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, {
        detail: error instanceof Error ? error.message : String(error),
      })
    }),
  )
  return { body: after, fields: [ADMIN_TWO_FACTOR_FIELD] }
}
