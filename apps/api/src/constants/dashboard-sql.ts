import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardSqlStatements } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const DASHBOARD_SQL: DashboardSqlStatements = {
  UPSERT:
    'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO UPDATE SET created_at = excluded.created_at, updated_at = excluded.updated_at, search = excluded.search, data = excluded.data',
  INSERT_NEW:
    'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO NOTHING',
  CLAIM_DUE:
    "UPDATE dashboard_rows SET data = json_set(data, '$.dueAt', ?) WHERE rowid IN (SELECT rowid FROM dashboard_rows WHERE collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices', 'inbound', 'held_emails', 'broadcasts') AND collection = ? AND json_extract(data, '$.dueAt') <= ? ORDER BY json_extract(data, '$.dueAt') ASC LIMIT ?) RETURNING data",
  CREATE_OR:
    'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO UPDATE SET updated_at = excluded.updated_at, data = ',
  CHANGE: 'UPDATE dashboard_rows SET updated_at = ?, data = ',
  ONE: 'SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?',
  REMOVE: 'DELETE FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?',
  REMOVE_WORKSPACE: 'DELETE FROM dashboard_rows WHERE workspace_id = ?',
  REMOVE_MATCHING: 'DELETE FROM dashboard_rows WHERE collection = ? AND ',
  REMOVE_OLD:
    "DELETE FROM dashboard_rows WHERE rowid IN (SELECT rowid FROM dashboard_rows WHERE collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits', 'workspace_orders', 'system_mails', 'system_mail_events') AND collection = ? AND created_at < ? LIMIT ?)",
  ROWS: 'SELECT data FROM dashboard_rows WHERE ',
  COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows WHERE ',
  FIND: 'SELECT data FROM dashboard_rows WHERE collection = ? AND ',
  FIND_MANY: ' ORDER BY created_at ASC, rowid ASC LIMIT ?',
  KEY: ' WHERE collection = ? AND workspace_id = ? AND id = ?',
  NEWEST: ' ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?',
  OLDEST: ' ORDER BY created_at ASC, rowid ASC LIMIT ? OFFSET ?',
  SCOPE: 'collection = ? AND workspace_id = ?',
  SINCE: 'created_at >= ?',
  UNTIL: 'created_at <= ?',
  SEARCH: 'instr(search, ?) > 0',
  AND: ' AND ',
  FIRST: ' LIMIT 1',
  BELOW:
    '(created_at, rowid) < (SELECT created_at, rowid FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?)',
  ABOVE:
    '(created_at, rowid) > (SELECT created_at, rowid FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?)',
  INSERT_ROWS:
    'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ',
  INSERT_ROW: '(?, ?, ?, ?, ?, ?, ?)',
  INSERT_ROWS_NEW: ' ON CONFLICT (collection, workspace_id, id) DO NOTHING RETURNING id',
  HELD: 'SELECT DISTINCT json_extract(data, ',
  HELD_FROM: ') AS value FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND ',
  MANY: 'SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id IN (',
  RETURNING: ' RETURNING data',
  PAST_ID: 'id > ?',
  BEFORE_ID: 'id < ?',
  BY_ID: ' ORDER BY id ASC LIMIT ?',
}

export const DASHBOARD_SQL_FIELD: RegExp = /^[A-Za-z][A-Za-z0-9_]*$/

export const DASHBOARD_SQL_PATH_SEPARATOR: string = '.'

export const DASHBOARD_SQL_BATCH: number = 40

export const DASHBOARD_SQL_INSERT_ROWS: number = 14

export const DASHBOARD_SQL_HELD_VALUES: number = 90

export const DASHBOARD_SQL_MARK: string = '?'

export const DASHBOARD_SQL_LIST: string = ', '

export const DASHBOARD_SQL_NO_LIMIT: number = -1

export const DASHBOARD_SQL_ID_END: string = '~'

export const DASHBOARD_SQL_LIMIT_MAX: number = 1_000_000

export const DASHBOARD_SQL_UPDATED_PATH: string = 'updatedAt'

export const DASHBOARD_SQL_DUE_PATH: string = 'dueAt'

export const DASHBOARD_DUE_COLLECTIONS: readonly DashboardCollection[] = [
  DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
  DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
  DASHBOARD_COLLECTIONS.IMPORTS,
  DASHBOARD_COLLECTIONS.IMAGES,
  DASHBOARD_COLLECTIONS.SANDBOX_RUNS,
  DASHBOARD_COLLECTIONS.NOTICES,
  DASHBOARD_COLLECTIONS.INBOUND,
  DASHBOARD_COLLECTIONS.HELD_EMAILS,
  DASHBOARD_COLLECTIONS.BROADCASTS,
]

export const DASHBOARD_SQL_READ: RegExp = /^\s*select/i

export const DASHBOARD_SQL_MIGRATION: RegExp = /\.sql$/

export const DASHBOARD_SQL_FIND_MAX: number = 200
