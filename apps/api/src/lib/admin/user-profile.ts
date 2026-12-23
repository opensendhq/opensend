import { ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_CHANGE_KINDS,
  ADMIN_EMAIL_MAX,
  ADMIN_ERROR_CODES,
  ADMIN_USER_FIELDS,
} from '#api/constants/admin-contract'
import {
  ADMIN_DATA_LOG_EVENTS,
  ADMIN_EDIT_SIDES,
  ADMIN_SQL,
  ADMIN_TAKEN_CONSTRAINT,
  ADMIN_USER_FIELD_LIST,
} from '#api/constants/admin-data'
import { DASHBOARD_EMAIL_NEW_SLOT } from '#api/constants/dashboard-account'
import { DASHBOARD_EMAIL_MOVED_LETTER } from '#api/constants/dashboard-system-mail'
import { adminChangeFields, adminChangeId } from '#api/lib/admin/changes'
import {
  adminChangedFields,
  adminConflictOf,
  adminEditAddress,
  adminEditBodyOf,
  adminEditName,
  adminEditSideOf,
  adminEditText,
} from '#api/lib/admin/edits'
import { adminUser } from '#api/lib/admin/people'
import { adminTotal } from '#api/lib/admin/reads'
import { AdminRefusal } from '#api/lib/admin/refusal'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type { AdminPorts } from '#api/types/interfaces/admin'
import type { AdminUserEdit, AdminUserProfile } from '#api/types/interfaces/admin-contract'
import type { DashboardSqlDatabase, DashboardSqlStatement } from '#api/types/interfaces/dashboard'
import type { AdminChangeRun, AdminUserField } from '#api/types/types/admin'

const log = createLog(ADMIN_LOG_SCOPE)

const sideOf = (node: unknown, side: string): AdminUserProfile => {
  const held = adminEditSideOf(node, side, ADMIN_USER_FIELD_LIST)
  return {
    name: adminEditText(held, side, ADMIN_USER_FIELDS.NAME),
    email: adminEditText(held, side, ADMIN_USER_FIELDS.EMAIL),
  }
}

export const adminUserEditOf = (text: string): AdminUserEdit => {
  const node = adminEditBodyOf(text)
  const before = sideOf(node, ADMIN_EDIT_SIDES.BEFORE)
  const given = sideOf(node, ADMIN_EDIT_SIDES.AFTER)
  return {
    before,
    after: {
      name:
        given.name === before.name ? before.name : adminEditName(given.name, ADMIN_USER_FIELDS.NAME),
      email:
        given.email === before.email
          ? before.email
          : adminEditAddress(given.email, ADMIN_USER_FIELDS.EMAIL, ADMIN_EMAIL_MAX, true),
    },
  }
}

const takenBy = async (db: DashboardSqlDatabase, email: string, id: string): Promise<boolean> =>
  (await adminTotal(db, ADMIN_SQL.USER_EMAIL_TAKEN, [email, id])) > 0

const noticeSent = async (
  ports: AdminPorts | null,
  to: string,
  address: string,
): Promise<void> => {
  if (!ports?.mail) {
    log.warn(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, { reason: 'mail_off' })
    return
  }
  const letter = await systemLetterBody(DASHBOARD_EMAIL_MOVED_LETTER, systemBrandOf(ports), {
    [DASHBOARD_EMAIL_NEW_SLOT]: address,
  })
  const sent = await ports.mail({ to, ...letter })
  if (!sent.accepted) log.error(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, { detail: sent.detail })
}

const statementsOf = (
  db: DashboardSqlDatabase,
  fields: AdminUserField[],
  edit: AdminUserEdit,
  change: unknown[],
  id: string,
  now: number,
): DashboardSqlStatement[] => {
  const renamed = fields.includes(ADMIN_USER_FIELDS.NAME)
  const moved = fields.includes(ADMIN_USER_FIELDS.EMAIL)
  const guards = [
    ...(renamed ? [ADMIN_SQL.USER_GUARD_NAME] : []),
    ...(moved ? [ADMIN_SQL.USER_GUARD_EMAIL, ADMIN_SQL.USER_FREE_EMAIL] : []),
  ].join(ADMIN_SQL.AND)
  const guardValues = [
    ...(renamed ? [edit.before.name] : []),
    ...(moved ? [edit.before.email, edit.after.email, id] : []),
  ]
  const sets = `${renamed ? ADMIN_SQL.USER_SET_NAME : ''}${moved ? ADMIN_SQL.USER_SET_EMAIL : ''}`
  const setValues = [...(renamed ? [edit.after.name] : []), ...(moved ? [edit.after.email] : [])]
  return [
    db
      .prepare(
        `${ADMIN_SQL.CHANGE_INSERT}${ADMIN_SQL.USER_EDIT_TARGET}${ADMIN_SQL.AND}${guards}${ADMIN_SQL.CLOSE}`,
      )
      .bind(...change, id, ...guardValues),
    db
      .prepare(`${ADMIN_SQL.USER_EDIT}${sets}${ADMIN_SQL.USER_EDIT_WHERE}${ADMIN_SQL.AND}${guards}`)
      .bind(now, ...setValues, id, ...guardValues),
    ...(renamed
      ? [
          db
            .prepare(ADMIN_SQL.MEMBER_NAMES)
            .bind(now, edit.after.name, edit.after.name.toLowerCase(), id, id, edit.after.name),
        ]
      : []),
    ...(moved
      ? [
          db
            .prepare(ADMIN_SQL.MEMBER_EMAILS)
            .bind(
              now,
              edit.after.email,
              edit.before.email,
              edit.after.email,
              id,
              id,
              edit.after.email,
            ),
          db.prepare(ADMIN_SQL.USER_PROVIDERS_DROP).bind(id, id, edit.after.email),
          db.prepare(ADMIN_SQL.USER_SESSIONS_DROP).bind(id, id, edit.after.email),
        ]
      : []),
  ]
}

export const adminUserProfileChange: AdminChangeRun = async ({
  db,
  id,
  text,
  now,
  admin,
  ports,
  defer,
}) => {
  const edit = adminUserEditOf(text)
  const body = await adminUser(db, id, now)
  const fields = adminChangedFields(ADMIN_USER_FIELD_LIST, edit.before, edit.after)
  if (!fields.length) return { body, fields }
  const conflict = adminConflictOf(fields, { name: body.name, email: body.email }, edit.before)
  if (conflict) throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_CONFLICT, conflict)
  const moved = fields.includes(ADMIN_USER_FIELDS.EMAIL)
  if (moved && (await takenBy(db, edit.after.email, id))) {
    throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_TAKEN, ADMIN_USER_FIELDS.EMAIL)
  }
  const change = [
    adminChangeId(),
    now,
    admin.email,
    admin.name,
    ADMIN_CHANGE_KINDS.USER,
    id,
    adminChangeFields(fields, edit.before, edit.after),
  ]
  let results
  try {
    results = await db.batch(statementsOf(db, fields, edit, change, id, now))
  } catch (error) {
    if (moved && error instanceof Error && error.message.includes(ADMIN_TAKEN_CONSTRAINT)) {
      throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_TAKEN, ADMIN_USER_FIELDS.EMAIL)
    }
    throw error
  }
  if (!results[1]?.meta?.changes) {
    if (moved && (await takenBy(db, edit.after.email, id))) {
      throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_TAKEN, ADMIN_USER_FIELDS.EMAIL)
    }
    throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_CONFLICT)
  }
  if (moved) {
    defer(
      noticeSent(ports, edit.before.email, edit.after.email).catch((error: unknown) => {
        log.error(ADMIN_DATA_LOG_EVENTS.NOTICE_UNSENT, {
          detail: error instanceof Error ? error.message : String(error),
        })
      }),
    )
  }
  return { body: await adminUser(db, id, now), fields }
}
