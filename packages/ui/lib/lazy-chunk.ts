import { lazy } from 'react'
import {
  CHUNK_RELOAD_STORAGE_KEY,
  CHUNK_RELOAD_WINDOW_MS,
  VITE_PRELOAD_ERROR_EVENT,
} from '#ui/constants/lib'

let reloading = false

const lastReloadAt = (): number | null => {
  try {
    return Number(window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY)) || 0
  } catch {
    return null
  }
}

const claimReload = (): boolean => {
  if (reloading) return true
  if (typeof window === 'undefined') return false
  const last = lastReloadAt()
  if (last === null || Date.now() - last <= CHUNK_RELOAD_WINDOW_MS) return false
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(Date.now()))
  } catch {
    return false
  }
  reloading = true
  return true
}

const reloadForChunk = (): boolean => {
  if (!claimReload()) return false
  window.location.reload()
  return true
}

export const installChunkReload = () => {
  const onPreloadError = (event: Event) => {
    if (reloadForChunk()) event.preventDefault()
  }
  window.addEventListener(VITE_PRELOAD_ERROR_EVENT, onPreloadError)
  return () => window.removeEventListener(VITE_PRELOAD_ERROR_EVENT, onPreloadError)
}

export const neverSettled = (): Promise<never> => new Promise<never>(() => undefined)

export const unlessReloading =
  <Value>(load: () => Promise<Value>) =>
  (): Promise<Value> =>
    load().catch((error: unknown) => {
      if (reloading) return neverSettled()
      throw error
    })

export const lazyPart: typeof lazy = (load) =>
  lazy(() =>
    load().catch((error: unknown) => {
      if (typeof window === 'undefined') throw error
      return neverSettled()
    }),
  )

export const lazyChunk: typeof lazy = (load) =>
  lazy(() =>
    load().catch((error: unknown) => {
      if (!reloadForChunk()) throw error
      return neverSettled()
    }),
  )
