import { ADMIN_CHANGES_MAX } from '#api/constants/admin-contract'
import {
  ADMIN_CHANGE_ID_PREFIX,
  ADMIN_MISSING_TABLE,
  ADMIN_SQL,
} from '#api/constants/admin-data'
import { adminNewId } from '#api/lib/admin/new-id'
import {
  adminField,
  adminIso,
  adminJson,
  adminNumber,
  adminRows,
  adminText,
} from '#api/lib/admin/reads'
import type { AdminChange, AdminChangeField } from '#api/types/interfaces/admin-contract'
import type { AdminChangeRecord } from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminChangeKind, AdminChangeValue } from '#api/types/types/admin-contract'

export const adminChangeId = (): string => adminNewId(ADMIN_CHANGE_ID_PREFIX)

const valueOf = (value: unknown): AdminChangeValue =>
  typeof value === 'boolean' ? value : adminText(value)

const fieldOf = (node: unknown): AdminChangeField => ({
  field: adminText(adminField(node, 'field')),
  from: valueOf(adminField(node, 'from')),
  to: valueOf(adminField(node, 'to')),
})

const changeOf = (record: AdminChangeRecord): AdminChange => {
  const fields = adminJson(adminText(record.fields))
  return {
    id: record.id,
    at: adminIso(adminNumber(record.createdAt)),
    adminEmail: adminText(record.adminEmail),
    adminName: adminText(record.adminName),
    fields: Array.isArray(fields) ? fields.map(fieldOf).filter((field) => field.field) : [],
  }
}

export const adminMissingTable = (error: unknown): boolean =>
  error instanceof Error && error.message.includes(ADMIN_MISSING_TABLE)

export const adminChangesOf = async (
  db: DashboardSqlDatabase,
  kind: AdminChangeKind,
  id: string,
): Promise<AdminChange[]> => {
  try {
    const records = await adminRows<AdminChangeRecord>(db, ADMIN_SQL.CHANGES, [
      kind,
      id,
      ADMIN_CHANGES_MAX,
    ])
    return records.map(changeOf)
  } catch (error) {
    if (adminMissingTable(error)) return []
    throw error
  }
}

export const adminChangeFields = <Settings extends object>(
  fields: (keyof Settings)[],
  before: Settings,
  after: Settings,
): string =>
  JSON.stringify(
    fields.map((field) => ({ field, from: before[field], to: after[field] })),
  )
