import {
  CHUNK_RELOAD_STORAGE_KEY,
  CHUNK_RELOAD_WINDOW_MS,
  VITE_PRELOAD_ERROR_EVENT,
} from '#ui/constants/lib'
import type { ChunkLoad, LateLoad, LatePart } from '#ui/types/types/lib'
import type { LateModule } from '#ui/types/interfaces/lib'
import { createElement, lazy, useState } from 'react'

const arrived = new WeakMap<ChunkLoad, unknown>()

let reloading = false
let quiet = 0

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
    if (quiet === 0 && reloadForChunk()) event.preventDefault()
  }
  window.addEventListener(VITE_PRELOAD_ERROR_EVENT, onPreloadError)
  return () => window.removeEventListener(VITE_PRELOAD_ERROR_EVENT, onPreloadError)
}

const arriving = async <Module>(load: () => Promise<Module>): Promise<Module> => {
  const module = await load()
  arrived.set(load, module)
  return module
}

const partOf = <Props>(load: LateLoad<Props>): LatePart<Props> | undefined =>
  (arrived.get(load) as LateModule<Props> | undefined)?.default

const arrivingQuietly = async <Module>(
  load: () => Promise<Module>,
): Promise<Module | undefined> => {
  if (arrived.has(load)) return arrived.get(load) as Module
  quiet += 1
  try {
    return await arriving(load)
  } catch {
    return undefined
  } finally {
    quiet -= 1
  }
}

export const quietly = (load: ChunkLoad): void => {
  void arrivingQuietly(load)
}

export const partQuietly = async <Props>(
  load: LateLoad<Props>,
): Promise<LatePart<Props> | undefined> => (await arrivingQuietly(load))?.default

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

export const lazyChunk = <Props extends object>(load: LateLoad<Props>): LatePart<Props> => {
  const Arriving: LatePart<Props> = lazy(() =>
    arriving(load).catch((error: unknown) => {
      if (!reloadForChunk()) throw error
      return neverSettled()
    }),
  )

  return function LateChunk(props) {
    const [Part] = useState(() => partOf(load) ?? Arriving)
    return createElement(Part, props)
  }
}
