import {
  ADMIN_CHANGE_KINDS,
  ADMIN_EMAIL_MAX,
  ADMIN_ERROR_CODES,
  ADMIN_WORKSPACE_FIELDS,
} from '#api/constants/admin-contract'
import {
  ADMIN_EDIT_SIDES,
  ADMIN_SQL,
  ADMIN_WORKSPACE_EDIT_FIELDS,
  ADMIN_WORKSPACE_FIELD_LIST,
  adminFieldGuard,
  adminFieldSet,
} from '#api/constants/admin-data'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { adminChangeFields, adminChangeId } from '#api/lib/admin/changes'
import {
  adminChangedFields,
  adminConflictOf,
  adminEditAddress,
  adminEditBodyOf,
  adminEditFlag,
  adminEditName,
  adminEditSideOf,
  adminEditText,
} from '#api/lib/admin/edits'
import { adminBillingMailed } from '#api/lib/admin/billing'
import { AdminRefusal } from '#api/lib/admin/refusal'
import { adminWorkspace } from '#api/lib/admin/workspaces'
import type {
  AdminWorkspaceBody,
  AdminWorkspaceEdit,
  AdminWorkspaceSettings,
} from '#api/types/interfaces/admin-contract'
import type { AdminEditStatements } from '#api/types/interfaces/admin-data'
import type { AdminChangeRun, AdminWorkspaceField } from '#api/types/types/admin'

const sideOf = (node: unknown, side: string): AdminWorkspaceSettings => {
  const held = adminEditSideOf(node, side, ADMIN_WORKSPACE_FIELD_LIST)
  return {
    name: adminEditText(held, side, ADMIN_WORKSPACE_FIELDS.NAME),
    billingEmail: adminEditText(held, side, ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL),
    replyTo: adminEditText(held, side, ADMIN_WORKSPACE_FIELDS.REPLY_TO),
    requireTwoFactor: adminEditFlag(held, side, ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR),
  }
}

const settledText = (given: string, before: string, settle: (value: string) => string): string =>
  given === before ? before : settle(given)

export const adminWorkspaceEditOf = (text: string): AdminWorkspaceEdit => {
  const node = adminEditBodyOf(text)
  const before = sideOf(node, ADMIN_EDIT_SIDES.BEFORE)
  const given = sideOf(node, ADMIN_EDIT_SIDES.AFTER)
  return {
    before,
    after: {
      name: settledText(given.name, before.name, (value) =>
        adminEditName(value, ADMIN_WORKSPACE_FIELDS.NAME),
      ),
      billingEmail: settledText(given.billingEmail, before.billingEmail, (value) =>
        adminEditAddress(value, ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL, DASHBOARD_NAME_MAX, true),
      ),
      replyTo: settledText(given.replyTo, before.replyTo, (value) =>
        value.trim()
          ? adminEditAddress(value, ADMIN_WORKSPACE_FIELDS.REPLY_TO, ADMIN_EMAIL_MAX, false)
          : '',
      ),
      requireTwoFactor: given.requireTwoFactor,
    },
  }
}

const settingsOf = (body: AdminWorkspaceBody): AdminWorkspaceSettings => ({
  name: body.name,
  billingEmail: body.billingEmail,
  replyTo: body.replyTo,
  requireTwoFactor: body.requireTwoFactor,
})

const sqlValueOf = (value: string | boolean): string | number =>
  typeof value === 'boolean' ? Number(value) : value

const statementsOf = (
  fields: AdminWorkspaceField[],
  edit: AdminWorkspaceEdit,
): AdminEditStatements => ({
  guards: fields.map((field) => adminFieldGuard(ADMIN_WORKSPACE_EDIT_FIELDS[field])),
  guardValues: fields.map((field) => sqlValueOf(edit.before[field])),
  sets: [
    ...fields.map((field) => adminFieldSet(ADMIN_WORKSPACE_EDIT_FIELDS[field])),
    ...(fields.includes(ADMIN_WORKSPACE_FIELDS.NAME) ? [ADMIN_SQL.WORKSPACE_NAMED] : []),
  ],
  setValues: fields.map((field) => {
    const value = edit.after[field]
    return typeof value === 'boolean' ? String(value) : value
  }),
})

export const adminWorkspaceSettingsChange: AdminChangeRun = async ({
  db,
  id,
  text,
  now,
  admin,
  ports,
}) => {
  const edit = adminWorkspaceEditOf(text)
  const body = await adminWorkspace(db, id, now)
  const fields = adminChangedFields(ADMIN_WORKSPACE_FIELD_LIST, edit.before, edit.after)
  if (!fields.length) return { body, fields }
  const conflict = adminConflictOf(fields, settingsOf(body), edit.before)
  if (conflict) throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_CONFLICT, conflict)
  const requiring =
    fields.includes(ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR) && edit.after.requireTwoFactor
  if (requiring && !body.ownerTwoFactor) {
    throw new AdminRefusal(
      ADMIN_ERROR_CODES.ADMIN_OWNER_TWO_FACTOR,
      ADMIN_WORKSPACE_FIELDS.REQUIRE_TWO_FACTOR,
    )
  }
  const { billingEmail } = edit.after
  if (ports?.billing && billingEmail && fields.includes(ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL)) {
    await adminBillingMailed(db, ports.billing, id, billingEmail)
  }
  const statements = statementsOf(fields, edit)
  const guard = statements.guards.join(ADMIN_SQL.AND)
  const [, updated] = await db.batch([
    db
      .prepare(
        `${ADMIN_SQL.CHANGE_INSERT}${ADMIN_SQL.WORKSPACE_EDIT_TARGET}${ADMIN_SQL.AND}${guard}${ADMIN_SQL.CLOSE}`,
      )
      .bind(
        adminChangeId(),
        now,
        admin.email,
        admin.name,
        ADMIN_CHANGE_KINDS.WORKSPACE,
        id,
        adminChangeFields(fields, edit.before, edit.after),
        id,
        id,
        ...statements.guardValues,
      ),
    db
      .prepare(
        `${ADMIN_SQL.WORKSPACE_EDIT}${statements.sets.join('')}${ADMIN_SQL.WORKSPACE_EDIT_WHERE}${ADMIN_SQL.AND}${guard}`,
      )
      .bind(now, ...statements.setValues, id, id, ...statements.guardValues),
  ])
  if (!updated?.meta?.changes) throw new AdminRefusal(ADMIN_ERROR_CODES.ADMIN_CONFLICT)
  return { body: await adminWorkspace(db, id, now), fields }
}
