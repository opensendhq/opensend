import {
  LIST_COUNTS_FLUSH_MS,
  LIST_COUNTS_LIMIT,
  LIST_COUNTS_NO_WORKSPACE,
  LIST_COUNTS_STORAGE_KEY,
} from '#ui/constants/list-counts'
import type { ListCountBook, ListCountKey, ListCountShelf } from '#ui/types/types/list-counts'
import { hintedWorkspace, tabWorkspace } from '#ui/lib/workspace-hint'
import { hashKey } from '@tanstack/react-query'

let book: ListCountBook | null = null
let flushTimer: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

const shelfFrom = (value: unknown): ListCountShelf => {
  const shelf: ListCountShelf = {}
  if (!value || typeof value !== 'object') return shelf
  for (const [id, count] of Object.entries(value)) {
    if (isCount(count)) shelf[id] = Math.floor(count)
  }
  return shelf
}

const readStored = (): ListCountBook => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LIST_COUNTS_STORAGE_KEY) ?? '{}')
    if (!parsed || typeof parsed !== 'object') return {}
    return Object.fromEntries(
      Object.entries(parsed).map(([workspace, shelf]) => [workspace, shelfFrom(shelf)]),
    )
  } catch {
    return {}
  }
}

const load = (): ListCountBook => {
  book ??= typeof window === 'undefined' ? {} : readStored()
  return book
}

const workspaceScope = (): string => tabWorkspace() ?? hintedWorkspace() ?? LIST_COUNTS_NO_WORKSPACE

const flush = () => {
  flushTimer = null
  try {
    localStorage.setItem(LIST_COUNTS_STORAGE_KEY, JSON.stringify(load()))
  } catch {
    return
  }
}

const scheduleFlush = () => {
  if (flushTimer || typeof window === 'undefined') return
  flushTimer = setTimeout(flush, LIST_COUNTS_FLUSH_MS)
}

export const listCountId = (key: ListCountKey): string =>
  typeof key === 'string' ? key : hashKey(key)

export const readListCount = (id: string): number | undefined => load()[workspaceScope()]?.[id]

export const rememberListCount = (id: string, count: number): void => {
  if (!isCount(count)) return
  const scope = workspaceScope()
  const current = load()
  const shelf = current[scope] ?? {}
  if (shelf[id] === Math.floor(count)) return
  const entries = Object.entries(shelf).filter(([key]) => key !== id)
  const kept = entries.slice(Math.max(0, entries.length - LIST_COUNTS_LIMIT + 1))
  current[scope] = { ...Object.fromEntries(kept), [id]: Math.floor(count) }
  scheduleFlush()
  for (const listener of listeners) listener()
}

export const subscribeListCounts = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
