import { use } from 'react'
import { useHydrated } from '#ui/hooks/use-hydrated'
import { isRefused } from '#ui/lib/kept-promise'
import { neverSettled } from '#ui/lib/lazy-chunk'

const staying = neverSettled()

export function useKeptPromise<Value>(promise: Promise<Value>): Value {
  const taken = useHydrated() || typeof window === 'undefined'
  return use(taken || !isRefused(promise) ? promise : staying)
}
