import { DASHBOARD_FILES_REMOVE_CHUNK } from '#api/constants/dashboard-images'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type {
  DashboardBucket,
  DashboardFilesPort,
  DashboardMemoryFile,
} from '#api/types/interfaces/dashboard-images'

export const memoryFiles = (): DashboardFilesPort => {
  const held = new Map<string, DashboardMemoryFile>()
  return {
    put: async (key, bytes, type) => {
      held.set(key, { bytes: bytes.slice(), type })
    },
    get: async (key) => {
      const file = held.get(key)
      return file ? { body: file.bytes.slice(), type: file.type, size: file.bytes.byteLength } : null
    },
    remove: async (keys) => {
      for (const key of keys) held.delete(key)
    },
  }
}

export const bucketFiles = (bucket: DashboardBucket): DashboardFilesPort => ({
  put: async (key, bytes, type) => {
    await bucket.put(key, bytes, { httpMetadata: { contentType: type } })
  },
  get: async (key) => {
    const object = await bucket.get(key)
    return object
      ? { body: object.body, type: object.httpMetadata?.contentType ?? '', size: object.size }
      : null
  },
  remove: async (keys) => {
    for (let start = 0; start < keys.length; start += DASHBOARD_FILES_REMOVE_CHUNK) {
      await bucket.delete(keys.slice(start, start + DASHBOARD_FILES_REMOVE_CHUNK))
    }
  },
})

let memory: DashboardFilesPort | undefined

export const dashboardFilesFor = (env: DashboardEnv): DashboardFilesPort | null => {
  if (env.FILES) return bucketFiles(env.FILES)
  if (env.DB) return null
  memory ??= memoryFiles()
  return memory
}
