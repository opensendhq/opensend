import {
  AVATAR_LOADED_FLUSH_MS,
  AVATAR_LOADED_LIMIT,
  AVATAR_LOADED_STORAGE_KEY,
} from '#ui/constants/avatar-loaded'

let loadedSources: Set<string> | null = null
let flushTimer: ReturnType<typeof setTimeout> | null = null

const readStored = (): Set<string> => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(AVATAR_LOADED_STORAGE_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((src): src is string => typeof src === 'string'))
  } catch {
    return new Set()
  }
}

const load = (): Set<string> => {
  loadedSources ??= typeof window === 'undefined' ? new Set() : readStored()
  return loadedSources
}

const flush = () => {
  flushTimer = null
  try {
    localStorage.setItem(AVATAR_LOADED_STORAGE_KEY, JSON.stringify([...load()]))
  } catch {
    return
  }
}

const scheduleFlush = () => {
  if (flushTimer || typeof window === 'undefined') return
  flushTimer = setTimeout(flush, AVATAR_LOADED_FLUSH_MS)
}

export const rememberLoadedAvatar = (src: string): void => {
  const sources = load()
  if (sources.has(src)) return
  sources.add(src)
  for (const oldest of sources) {
    if (sources.size <= AVATAR_LOADED_LIMIT) break
    sources.delete(oldest)
  }
  scheduleFlush()
}

export const forgetLoadedAvatar = (src: string): void => {
  if (load().delete(src)) scheduleFlush()
}

export const avatarLoadedBefore = (src: string | null | undefined): boolean =>
  Boolean(src) && load().has(src ?? '')
