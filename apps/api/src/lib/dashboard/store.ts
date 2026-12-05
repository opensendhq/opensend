import { dashboardDemoIsOn } from '#api/lib/dashboard/identity'
import { demoSeed } from '#api/lib/dashboard/seed'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type {
  DashboardEnv,
  DashboardSqlDatabase,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

let memory: DashboardStore | undefined

const databases = new WeakMap<DashboardSqlDatabase, DashboardStore>()

const databaseStore = (db: DashboardSqlDatabase, demo: boolean): DashboardStore => {
  const known = databases.get(db)
  if (known) return known
  const store = d1DashboardStore(db, demo ? () => demoSeed(Date.now()) : undefined)
  databases.set(db, store)
  return store
}

export const dashboardStoreFor = (env: DashboardEnv): DashboardStore => {
  const demo = dashboardDemoIsOn(env)
  if (env.DB) return databaseStore(env.DB, demo)
  memory ??= memoryDashboardStore(demo ? demoSeed(Date.now()) : undefined)
  return memory
}
