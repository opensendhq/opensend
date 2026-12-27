import {
  DASHBOARD_EDGE_CACHES,
  DASHBOARD_FILE_COPIES_DROPPED_MAX,
  DASHBOARD_FILE_COPY_HEADERS,
  DASHBOARD_FILE_COPY_LANES,
  DASHBOARD_FILE_COPY_WORK,
} from '#api/constants/dashboard-images'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { inLanes } from '#api/lib/dashboard/lanes'
import type {
  DashboardEdgeCache,
  DashboardEdgeCaches,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardDefer } from '#api/types/types/dashboard'

const edgeCache = (): DashboardEdgeCache | undefined => {
  const caches: DashboardEdgeCaches | undefined = Reflect.get(globalThis, DASHBOARD_EDGE_CACHES)
  return caches?.default
}

export const fileCopyOf = async (address: string): Promise<Response | null> => {
  const cache = edgeCache()
  if (!cache) return null
  try {
    return (await cache.match(new Request(address))) ?? null
  } catch {
    return null
  }
}

export const fileCopyKept = async (
  address: string,
  answer: Response,
  defer?: DashboardDefer,
): Promise<void> => {
  const cache = edgeCache()
  if (!cache) return
  const { body, headers } = answer.clone()
  const copy = new Response(body, {
    headers: { ...Object.fromEntries(headers), ...DASHBOARD_FILE_COPY_HEADERS },
  })
  await afterwards(defer, DASHBOARD_FILE_COPY_WORK, () => cache.put(new Request(address), copy))
}

export const fileCopiesDropped = async (addresses: readonly string[]): Promise<void> => {
  const cache = edgeCache()
  if (!cache) return
  await inLanes(
    addresses.slice(0, DASHBOARD_FILE_COPIES_DROPPED_MAX),
    DASHBOARD_FILE_COPY_LANES,
    (address) => cache.delete(new Request(address)).catch(() => false),
  )
}
