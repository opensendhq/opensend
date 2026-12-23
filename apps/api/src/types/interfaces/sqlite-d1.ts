import type {
  DashboardSqlDatabase,
  DashboardSqlResult,
  DashboardSqlStatement,
} from '#api/types/interfaces/dashboard'
import type { Database } from 'bun:sqlite'

export interface DashboardSqliteStatement extends DashboardSqlStatement {
  execute(): DashboardSqlResult<unknown>
  raw(): Promise<unknown[][]>
}

export interface DashboardSqliteDatabase extends DashboardSqlDatabase {
  raw: Database
}

export interface DashboardSqlitePlanStep {
  detail: string
}
