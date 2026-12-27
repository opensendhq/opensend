import { use, useSyncExternalStore } from 'react'
import { subscribe } from '#ui/lib/hydrated'
import { isRefused } from '#ui/lib/kept-promise'
import { neverSettled } from '#ui/lib/lazy-chunk'

const staying = neverSettled()

const drawnAgain = (): boolean => false

export function useKeptPromise<Value>(promise: Promise<Value>): Value {
  const stays = useSyncExternalStore(
    subscribe,
    drawnAgain,
    () => typeof window !== 'undefined' && isRefused(promise),
  )
  return use(stays ? staying : promise)
}
