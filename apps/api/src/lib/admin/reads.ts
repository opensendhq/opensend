import { ADMIN_SQL, ADMIN_TIME_MAX, ADMIN_WORD_STARTS } from '#api/constants/admin-data'
import type { AdminClause } from '#api/types/interfaces/admin-data'
import type {
  DashboardSqlCount,
  DashboardSqlDatabase,
  DashboardSqlStatement,
} from '#api/types/interfaces/dashboard'

const bound = (
  db: DashboardSqlDatabase,
  sql: string,
  values: unknown[],
): DashboardSqlStatement => {
  const statement = db.prepare(sql)
  return values.length ? statement.bind(...values) : statement
}

export const adminRows = async <Row>(
  db: DashboardSqlDatabase,
  sql: string,
  values: unknown[] = [],
): Promise<Row[]> => (await bound(db, sql, values).all<Row>()).results

export const adminRow = <Row>(
  db: DashboardSqlDatabase,
  sql: string,
  values: unknown[] = [],
): Promise<Row | null> => bound(db, sql, values).first<Row>()

export const adminTotal = async (
  db: DashboardSqlDatabase,
  sql: string,
  values: unknown[] = [],
): Promise<number> => adminNumber((await adminRow<DashboardSqlCount>(db, sql, values))?.total)

export const adminWhere = (clauses: AdminClause[]): AdminClause => ({
  sql: clauses.length
    ? `${ADMIN_SQL.WHERE}${clauses.map((clause) => clause.sql).join(ADMIN_SQL.AND)}`
    : '',
  values: clauses.flatMap((clause) => clause.values),
})

export const adminMarks = (count: number): string =>
  Array.from({ length: count }, () => ADMIN_SQL.MARK).join(ADMIN_SQL.LIST)

export const adminNumber = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0

export const adminText = (value: unknown): string => (typeof value === 'string' ? value : '')

export const adminTextOrNull = (value: unknown): string | null => adminText(value) || null

export const adminNumberOrNull = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

export const adminBooleanOrNull = (value: unknown): boolean | null =>
  typeof value === 'boolean' ? value : null

export const adminSpellings = (text: string): string[] => {
  const lowered = text.toLowerCase()
  const titled = lowered.replace(
    ADMIN_WORD_STARTS,
    (_, lead: string, letter: string) => `${lead}${letter.toUpperCase()}`,
  )
  return [lowered, text, text.toUpperCase(), titled]
}

const isTime = (at: unknown): at is number =>
  typeof at === 'number' && Number.isFinite(at) && Math.abs(at) <= ADMIN_TIME_MAX

export const adminIso = (at: number): string => new Date(isTime(at) ? at : 0).toISOString()

export const adminIsoOrNull = (at: unknown): string | null => (isTime(at) ? adminIso(at) : null)

export const adminJson = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export const adminField = (node: unknown, name: string): unknown =>
  typeof node === 'object' && node !== null && !Array.isArray(node)
    ? Reflect.get(node, name)
    : undefined
