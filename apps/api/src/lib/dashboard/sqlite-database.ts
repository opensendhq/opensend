import { DASHBOARD_SQL_READ } from '#api/constants/dashboard-sql'
import type {
  DashboardSqlCount,
  DashboardSqlResult,
  DashboardSqlStatement,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardSqliteDatabase,
  DashboardSqliteStatement,
} from '#api/types/interfaces/sqlite-d1'
import type { Database, SQLQueryBindings } from 'bun:sqlite'

const isBound = (statement: DashboardSqlStatement): statement is DashboardSqliteStatement =>
  'execute' in statement

export const sqliteDatabaseOver = (raw: Database): DashboardSqliteDatabase => {
  const changed = (): number => {
    const row = raw.query('SELECT changes() AS total').get() as DashboardSqlCount | null
    return row?.total ?? 0
  }

  const statement = (sql: string, values: unknown[]): DashboardSqliteStatement => {
    const checked = (): SQLQueryBindings[] => {
      if (values.includes(undefined)) {
        throw new Error(`D1_TYPE_ERROR: Type 'undefined' not supported for a value bound in: ${sql}`)
      }
      return values as SQLQueryBindings[]
    }
    const execute = (): DashboardSqlResult<unknown> => {
      const bound = checked()
      const query = raw.query(sql)
      if (query.columnNames.length === 0) {
        return { results: [], meta: { changes: query.run(...bound).changes } }
      }
      const results = query.all(...bound)
      return { results, meta: { changes: DASHBOARD_SQL_READ.test(sql) ? 0 : changed() } }
    }
    return {
      execute,
      raw: async () => {
        const bound = checked()
        const query = raw.query(sql)
        if (query.columnNames.length > 0) return query.values(...bound)
        query.run(...bound)
        return []
      },
      bind: (...next: unknown[]) => statement(sql, next),
      all: async <Row>() => execute() as DashboardSqlResult<Row>,
      first: async <Row>() => (execute().results[0] as Row | undefined) ?? null,
      run: async () => execute(),
    }
  }

  return {
    raw,
    prepare: (sql: string) => statement(sql, []),
    batch: async (statements: DashboardSqlStatement[]) => {
      raw.exec('BEGIN')
      try {
        const results = statements.map((entry) => {
          if (!isBound(entry)) throw new Error('A statement from another database was batched.')
          return entry.execute()
        })
        raw.exec('COMMIT')
        return results
      } catch (error) {
        raw.exec('ROLLBACK')
        throw error
      }
    },
  }
}
