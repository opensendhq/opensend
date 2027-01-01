import { DASHBOARD_AUTH_ON } from '#api/constants/dashboard'
import { bucketFiles } from '#api/lib/dashboard/files'
import { dashboardDemoIsOn } from '#api/lib/dashboard/identity'
import { demoSeed } from '#api/lib/dashboard/seed'
import { storeWithBodies } from '#api/lib/dashboard/store-bodies'
import { d1DashboardStore } from '#api/lib/dashboard/store-d1'
import { memoryDashboardStore } from '#api/lib/dashboard/store-memory'
import type {
  DashboardEnv,
  DashboardSqlDatabase,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

let memory: DashboardStore | undefined

const databases = new WeakMap<DashboardSqlDatabase, DashboardStore>()

const databaseStore = (
  db: DashboardSqlDatabase,
  demo: boolean,
  { FILES, SELF_HOSTED }: DashboardEnv,
): DashboardStore => {
  const known = databases.get(db)
  if (known) return known
  const whole = d1DashboardStore(db, demo ? () => demoSeed(Date.now()) : undefined)
  const store =
    FILES && SELF_HOSTED !== DASHBOARD_AUTH_ON ? storeWithBodies(whole, bucketFiles(FILES)) : whole
  databases.set(db, store)
  return store
}

export const dashboardStoreFor = (env: DashboardEnv): DashboardStore => {
  const demo = dashboardDemoIsOn(env)
  if (env.DB) return databaseStore(env.DB, demo, env)
  memory ??= memoryDashboardStore(demo ? demoSeed(Date.now()) : undefined)
  return memory
}
