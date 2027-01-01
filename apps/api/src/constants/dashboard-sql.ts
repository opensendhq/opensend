import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardSqlStatements } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const DASHBOARD_CLAIMED_FROM: string = 'claimedFrom'

const DASHBOARD_SQL_DUE_ROWS: string =
  "collection IN ('automation_states', 'automation_runs', 'usage_reports', 'imports', 'images', 'sandbox_runs', 'notices', 'inbound', 'held_emails', 'broadcasts', 'inbox_threads', 'inbox_emails')"

export const DASHBOARD_SQL_AGED_ROWS: string =
  "collection IN ('idempotency', 'throttles', 'platform_events', 'webhook_deliveries', 'event_logs', 'usage_reports', 'notices', 'visits', 'workspace_orders', 'system_mails', 'system_mail_events')"

const dashboardClaim = (rows: string, path: string, only = ''): string => {
  const due = `json_extract(data, '$.${path}')`
  const held = `json_extract(held.data, '$.${path}')`
  const first = `SELECT min(workspace_id) FROM dashboard_rows WHERE ${rows} AND collection = ?2 AND ${due} IS NOT NULL`
  const shares = `WITH RECURSIVE spaces(id) AS (${first} UNION ALL SELECT (${first} AND workspace_id > spaces.id) FROM spaces WHERE spaces.id IS NOT NULL)`
  const share = `SELECT rowid FROM dashboard_rows WHERE ${rows} AND collection = ?2 AND workspace_id = spaces.id AND ${due} <= ?3${only} ORDER BY ${due} LIMIT ?4`
  const turns = `SELECT held.rowid AS place, ${held} AS due, ROW_NUMBER() OVER (PARTITION BY held.workspace_id ORDER BY ${held}) AS turn FROM spaces JOIN dashboard_rows AS held ON held.rowid IN (${share})`
  return `UPDATE dashboard_rows SET data = json_set(data, '$.${path}', ?1, '$.${DASHBOARD_CLAIMED_FROM}', ${due}) WHERE rowid IN (${shares} SELECT place FROM (${turns}) ORDER BY turn, due LIMIT ?4) RETURNING data`
}

export const DASHBOARD_SQL_MOVED_ON: string =
  "COALESCE(json_extract(dashboard_rows.data, '$.updatedAt'), 0) + 1"

const DASHBOARD_SQL_TOTAL: string =
  '(LENGTH(CAST(search AS BLOB)) + LENGTH(CAST(data AS BLOB))) AS total'

export const DASHBOARD_SQL: DashboardSqlStatements = {
  SIZE: `SELECT ${DASHBOARD_SQL_TOTAL} FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?`,
  UPSERT:
    `INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO UPDATE SET created_at = excluded.created_at, updated_at = excluded.updated_at, search = excluded.search, data = excluded.data RETURNING ${DASHBOARD_SQL_TOTAL}`,
  INSERT_NEW:
    `INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO NOTHING RETURNING ${DASHBOARD_SQL_TOTAL}`,
  CLAIM_DUE: dashboardClaim(DASHBOARD_SQL_DUE_ROWS, 'dueAt'),
  CLAIM_STEP: dashboardClaim(
    DASHBOARD_SQL_DUE_ROWS,
    'dueAt',
    " AND json_extract(data, '$.step') = ?5",
  ),
  CLAIM_RETRY: dashboardClaim("collection = 'webhook_deliveries'", 'nextAttemptAt'),
  CREATE_OR:
    `INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (collection, workspace_id, id) DO UPDATE SET updated_at = MAX(excluded.updated_at, ${DASHBOARD_SQL_MOVED_ON}), data = `,
  CHANGE: `UPDATE dashboard_rows SET updated_at = MAX(?, ${DASHBOARD_SQL_MOVED_ON}), data = `,
  SEARCH_AGAIN: 'UPDATE dashboard_rows SET search = ?',
  REPLACE:
    'UPDATE dashboard_rows SET updated_at = ?, search = ?, data = ? WHERE collection = ? AND workspace_id = ? AND id = ?',
  REPLACE_MOVED:
    'UPDATE dashboard_rows SET created_at = ?, updated_at = ?, search = ?, data = ? WHERE collection = ? AND workspace_id = ? AND id = ?',
  ONE: 'SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?',
  REMOVE: 'DELETE FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?',
  REMOVE_MANY: 'DELETE FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id IN (',
  REMOVE_WORKSPACE: 'DELETE FROM dashboard_rows WHERE workspace_id = ?',
  REMOVE_WHERE: 'DELETE FROM dashboard_rows WHERE ',
  REMOVE_MATCHING: 'DELETE FROM dashboard_rows WHERE collection = ? AND ',
  REMOVE_OLD: `DELETE FROM dashboard_rows WHERE rowid IN (SELECT rowid FROM dashboard_rows WHERE ${DASHBOARD_SQL_AGED_ROWS} AND collection = ? AND created_at < ? LIMIT ?)`,
  ROWS: 'SELECT data FROM dashboard_rows WHERE ',
  ROWS_WITHOUT: 'SELECT json_replace(data',
  ROWS_WITHOUT_FROM: ') AS data FROM dashboard_rows WHERE ',
  WHERE: ' WHERE ',
  COUNT: 'SELECT COUNT(*) AS total FROM dashboard_rows WHERE ',
  EACH: 'SELECT json_extract(data, ',
  EACH_COUNT: ') AS value, COUNT(*) AS total FROM dashboard_rows WHERE ',
  EACH_COUNTED: ' GROUP BY 1',
  EACH_NEWEST: ') AS value, MAX(created_at) AS latest, id FROM dashboard_rows WHERE ',
  EACH_LATEST: ' GROUP BY +value ORDER BY latest DESC',
  FIND: 'SELECT data FROM dashboard_rows WHERE collection = ? AND ',
  FIND_MANY: ' ORDER BY created_at ASC, rowid ASC LIMIT ?',
  KEY: ' WHERE collection = ? AND workspace_id = ? AND id = ?',
  NEWEST: ' ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?',
  OLDEST: ' ORDER BY created_at ASC, rowid ASC LIMIT ? OFFSET ?',
  SCOPE: 'collection = ? AND workspace_id = ?',
  SINCE: 'created_at >= ?',
  UNTIL: 'created_at <= ?',
  SEARCH: 'instr(search, ?) > 0',
  EVERY_WORD:
    'NOT EXISTS (SELECT 1 FROM json_each(?) AS word WHERE instr(search, word.value) = 0)',
  NO_WORD: 'NOT EXISTS (SELECT 1 FROM json_each(?) AS word WHERE instr(search, word.value) > 0)',
  LISTED: '(SELECT value FROM json_each(?))',
  LINKED: 'EXISTS (SELECT 1 FROM dashboard_rows AS linked WHERE ',
  LINKED_TO: ' = +dashboard_rows.id)',
  AND: ' AND ',
  OR: ' OR ',
  NEVER: '0 = 1',
  FIRST: ' LIMIT 1',
  BELOW:
    '(created_at, rowid) < (SELECT created_at, rowid FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?)',
  ABOVE:
    '(created_at, rowid) > (SELECT created_at, rowid FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id = ?)',
  INSERT_ROWS:
    'INSERT INTO dashboard_rows (collection, workspace_id, id, created_at, updated_at, search, data) VALUES ',
  INSERT_ROW: '(?, ?, ?, ?, ?, ?, ?)',
  INSERT_ROWS_NEW: ` ON CONFLICT (collection, workspace_id, id) DO NOTHING RETURNING id, ${DASHBOARD_SQL_TOTAL}`,
  HELD: 'SELECT DISTINCT json_extract(data, ',
  HELD_FROM: ') AS value FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND ',
  MANY: 'SELECT data FROM dashboard_rows WHERE collection = ? AND workspace_id = ? AND id IN (',
  RETURNING: ` RETURNING data, ${DASHBOARD_SQL_TOTAL}`,
  RETURNING_TOTAL: ` RETURNING ${DASHBOARD_SQL_TOTAL}`,
  RETURNING_ID: ') RETURNING id',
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

export const D1_VARIABLES_MAX: number = 100

export const D1_VALUE_BYTES_MAX: number = 2_000_000

export const D1_STATEMENT_BYTES_MAX: number = 100_000

export const DASHBOARD_SQL_UPDATED_PATH: string = 'updatedAt'

export const DASHBOARD_DUE_PATHS: Partial<Record<DashboardCollection, string>> = {
  [DASHBOARD_COLLECTIONS.AUTOMATION_STATES]: 'dueAt',
  [DASHBOARD_COLLECTIONS.AUTOMATION_RUNS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.IMPORTS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.IMAGES]: 'dueAt',
  [DASHBOARD_COLLECTIONS.SANDBOX_RUNS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.NOTICES]: 'dueAt',
  [DASHBOARD_COLLECTIONS.USAGE_REPORTS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.INBOUND]: 'dueAt',
  [DASHBOARD_COLLECTIONS.HELD_EMAILS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.BROADCASTS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.INBOX_THREADS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.INBOX_EMAILS]: 'dueAt',
  [DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES]: 'nextAttemptAt',
}

export const DASHBOARD_MOVING_COLLECTIONS: readonly DashboardCollection[] = [
  DASHBOARD_COLLECTIONS.INBOX_THREADS,
  DASHBOARD_COLLECTIONS.INBOX_DRAFTS,
]

export const DASHBOARD_SQL_READ: RegExp = /^\s*select/i

export const DASHBOARD_SQL_MIGRATION: RegExp = /\.sql$/

export const DASHBOARD_SQL_FIND_MAX: number = 200
