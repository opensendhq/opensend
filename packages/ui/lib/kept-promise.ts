import { KEPT_REFUSAL_MS, KEPT_STATUSES } from '#ui/constants/lib'

export const isRefused = (promise: Promise<unknown>): boolean =>
  'status' in promise && promise.status === KEPT_STATUSES.REJECTED

export const keptValue = <Value>(promise: Promise<Value> | undefined): Value | undefined =>
  promise && 'status' in promise && promise.status === KEPT_STATUSES.FULFILLED && 'value' in promise
    ? (promise.value as Value)
    : undefined

export const keptPromise = <Key, Value>(
  kept: Map<Key, Promise<Value>>,
  key: Key,
  start: () => Promise<Value>,
): Promise<Value> => {
  const known = kept.get(key)
  if (known) return known
  const started = start()
  kept.set(key, started)
  started.then(
    (value) => Object.assign(started, { status: KEPT_STATUSES.FULFILLED, value }),
    (reason: unknown) => {
      Object.assign(started, { status: KEPT_STATUSES.REJECTED, reason })
      setTimeout(() => kept.delete(key), KEPT_REFUSAL_MS)
    },
  )
  return started
}
