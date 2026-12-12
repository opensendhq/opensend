import {
  DASHBOARD_FILE_LENGTH_MESSAGE,
  DASHBOARD_FILES_REMOVE_CHUNK,
  DASHBOARD_FIXED_STREAM,
} from '#api/constants/dashboard-images'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type {
  DashboardBucket,
  DashboardBucketOptions,
  DashboardFilesPort,
  DashboardMemoryFile,
  DashboardStreamRuntime,
} from '#api/types/interfaces/dashboard-images'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

const exactly = (size: number): TransformStream<Uint8Array, Uint8Array> => {
  let seen = 0
  return new TransformStream<Uint8Array, Uint8Array>({
    transform: (chunk, controller) => {
      seen += chunk.byteLength
      if (seen > size) throw new Error(DASHBOARD_FILE_LENGTH_MESSAGE)
      controller.enqueue(chunk)
    },
    flush: () => {
      if (seen !== size) throw new Error(DASHBOARD_FILE_LENGTH_MESSAGE)
    },
  })
}

export const fileBytes = async (body: ReadableStream<Uint8Array>): Promise<DashboardBytes> =>
  new Uint8Array(await new Response(body).arrayBuffer())

const fixedStream = (): DashboardStreamRuntime['FixedLengthStream'] =>
  Reflect.get(globalThis, DASHBOARD_FIXED_STREAM)

export const memoryFiles = (): DashboardFilesPort => {
  const held = new Map<string, DashboardMemoryFile>()
  return {
    put: async (key, body, type, size) => {
      if (!(body instanceof ReadableStream)) {
        held.set(key, { bytes: body.slice(), type })
        return
      }
      const whole = size === undefined ? body : body.pipeThrough(exactly(size))
      held.set(key, { bytes: await fileBytes(whole), type })
    },
    get: async (key) => {
      const file = held.get(key)
      return file ? { body: file.bytes.slice(), type: file.type, size: file.bytes.byteLength } : null
    },
    remove: async (keys) => {
      for (const key of keys) held.delete(key)
    },
    removeUnder: async (prefix) => {
      const keys = [...held.keys()].filter((key) => key.startsWith(prefix))
      for (const key of keys) held.delete(key)
      return keys.length
    },
  }
}

export const bucketFiles = (bucket: DashboardBucket): DashboardFilesPort => ({
  put: async (key, body, type, size) => {
    const options: DashboardBucketOptions = { httpMetadata: { contentType: type } }
    if (!(body instanceof ReadableStream)) {
      await bucket.put(key, body, options)
      return
    }
    if (size === undefined) {
      await bucket.put(key, await fileBytes(body), options)
      return
    }
    const Fixed = fixedStream()
    if (!Fixed) {
      await bucket.put(key, body.pipeThrough(exactly(size)), options)
      return
    }
    const fixed = new Fixed(size)
    await Promise.all([bucket.put(key, fixed.readable, options), body.pipeTo(fixed.writable)])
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
  removeUnder: async (prefix) => {
    let removed = 0
    let cursor: string | undefined
    do {
      const page = await bucket.list(cursor ? { prefix, cursor } : { prefix })
      const keys = page.objects.map((entry) => entry.key)
      if (keys.length > 0) await bucket.delete(keys)
      removed += keys.length
      cursor = page.truncated ? page.cursor : undefined
    } while (cursor)
    return removed
  },
})

let memory: DashboardFilesPort | undefined

export const dashboardFilesFor = (env: DashboardEnv): DashboardFilesPort | null => {
  if (env.FILES) return bucketFiles(env.FILES)
  if (env.DB) return null
  memory ??= memoryFiles()
  return memory
}
