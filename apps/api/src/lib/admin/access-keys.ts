import { ADMIN_LOG_EVENTS, ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_ACCESS_KEY_ERRORS,
  ADMIN_ACCESS_KEYS,
  ADMIN_ACCESS_OK_STATUS,
} from '#api/constants/admin-access'
import { createLog } from '#api/lib/log'
import type { AdminAccessKeySetState } from '#api/types/interfaces/admin-access'
import { importJWK } from 'jose'
import type { JSONWebKeySet, JWK } from 'jose'

const log = createLog(ADMIN_LOG_SCOPE)

const emptyState = (): AdminAccessKeySetState => ({
  value: null,
  expiresAt: 0,
  failedAt: 0,
  readingUntil: 0,
})

let state: AdminAccessKeySetState = emptyState()

const importsAsVerifier = async (key: JWK): Promise<boolean> => {
  try {
    const imported = await importJWK({ ...key, ext: true }, ADMIN_ACCESS_KEYS.ALGORITHM)
    if (!(imported instanceof CryptoKey)) return false
    if (imported.type !== ADMIN_ACCESS_KEYS.KEY_KIND) return false
    const { algorithm } = imported
    if (!('modulusLength' in algorithm)) return false
    return Number(algorithm.modulusLength) >= ADMIN_ACCESS_KEYS.MIN_KEY_BITS
  } catch {
    return false
  }
}

const isUsableKey = async (candidate: unknown): Promise<boolean> => {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false
  const key = candidate as JWK
  if (key.kty !== ADMIN_ACCESS_KEYS.KEY_TYPE) return false
  if (typeof key.kid !== 'string' || !key.kid) return false
  if (key.alg !== undefined && key.alg !== ADMIN_ACCESS_KEYS.ALGORITHM) return false
  if (key.use !== undefined && key.use !== ADMIN_ACCESS_KEYS.KEY_USE) return false
  if (key.ext !== undefined && typeof key.ext !== 'boolean') return false
  if (
    key.key_ops !== undefined &&
    !(Array.isArray(key.key_ops) && key.key_ops.includes(ADMIN_ACCESS_KEYS.KEY_OPERATION))
  ) {
    return false
  }
  return importsAsVerifier(key)
}

const readKeys = async (): Promise<JSONWebKeySet> => {
  const response = await fetch(ADMIN_ACCESS_KEYS.URL, {
    redirect: ADMIN_ACCESS_KEYS.REDIRECT,
    signal: AbortSignal.timeout(ADMIN_ACCESS_KEYS.TIMEOUT),
  })
  if (response.status !== ADMIN_ACCESS_OK_STATUS) {
    await response.body?.cancel()
    throw new Error(`${ADMIN_ACCESS_KEY_ERRORS.STATUS} ${response.status}`)
  }
  const body: unknown = await response.json()
  const listed =
    body && typeof body === 'object' ? (body as Partial<JSONWebKeySet>).keys : undefined
  if (!Array.isArray(listed)) throw new Error(ADMIN_ACCESS_KEY_ERRORS.NOT_A_SET)
  const usable: JWK[] = []
  for (const key of listed) {
    if (await isUsableKey(key)) usable.push(key)
  }
  if (!usable.length) throw new Error(ADMIN_ACCESS_KEY_ERRORS.NONE_USABLE)
  return { keys: usable }
}

export const adminAccessKeys = async (refresh: boolean = false): Promise<JSONWebKeySet> => {
  const cache = state
  const now = Date.now()
  const fresh = cache.value && cache.expiresAt > now ? cache.value : null
  const kept =
    !refresh && cache.value && now - cache.expiresAt < ADMIN_ACCESS_KEYS.MAX_STALE
      ? cache.value
      : null
  const readLately =
    now - (cache.expiresAt - ADMIN_ACCESS_KEYS.TTL) < ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN
  const failedLately = now - cache.failedAt < ADMIN_ACCESS_KEYS.REFETCH_COOLDOWN
  const reading = now < cache.readingUntil

  if (fresh && (!refresh || readLately)) return fresh
  if (kept && (reading || failedLately)) return kept
  if (refresh && reading) throw new Error(ADMIN_ACCESS_KEY_ERRORS.READING)
  if (failedLately) throw new Error(ADMIN_ACCESS_KEY_ERRORS.FAILED_LATELY)

  cache.readingUntil = now + ADMIN_ACCESS_KEYS.TIMEOUT
  try {
    const value = await readKeys()
    state = { value, expiresAt: now + ADMIN_ACCESS_KEYS.TTL, failedAt: 0, readingUntil: 0 }
    return value
  } catch (error) {
    cache.failedAt = Date.now()
    cache.readingUntil = 0
    if (!kept) throw error
    log.error(ADMIN_LOG_EVENTS.ACCESS_UNAVAILABLE, {
      error: error instanceof Error ? error.message : String(error),
      stale: true,
    })
    return kept
  }
}

export const forgetAdminAccessKeys = (): void => {
  state = emptyState()
}
