import {
  OPENSEND_BROWSER_GLOBALS,
  OPENSEND_BROWSER_REFUSED,
  OPENSEND_DEFAULT_URL,
  OPENSEND_ERROR_CODES,
  OPENSEND_HTTP_SCHEME,
  OPENSEND_HTTPS_SCHEME,
  OPENSEND_INVALID_ADDRESS,
  OPENSEND_INVALID_KEY,
  OPENSEND_INVALID_RETRIES,
  OPENSEND_INVALID_TIMEOUT,
  OPENSEND_LOOPBACK_NAMES,
  OPENSEND_TIMEOUT_MAX,
  OPENSEND_KEY_ENV,
  OPENSEND_KEY_PATTERN,
  OPENSEND_METHOD_KEY,
  OPENSEND_MISSING_KEY,
  OPENSEND_RETRIES,
  OPENSEND_RETRIES_MAX,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_TRAILING_SLASHES,
  OPENSEND_URL_ENV,
} from '#opensend/constants/client'
import { OPENSEND_METHODS } from '#opensend/constants/methods.generated'
import { OpenSendError } from '#opensend/lib/errors'
import { sent } from '#opensend/lib/request'
import type { OpenSendConfig, OpenSendOptions } from '#opensend/types/interfaces/client'
import type {
  OpenSendClient,
  OpenSendConstructor,
  OpenSendNamespaces,
} from '#opensend/types/types/client'

const fromEnv = (name: string): string | undefined => {
  try {
    return typeof process === 'undefined' ? undefined : process.env[name]
  } catch {
    return undefined
  }
}

const missing = (message: string, code: string): OpenSendError =>
  new OpenSendError(message, { status: null, code, type: null, requestId: null })

const invalid = (message: string): OpenSendError =>
  missing(message, OPENSEND_ERROR_CODES.INVALID_OPTION)

const addressOf = (given: string): string => {
  if (!given) return OPENSEND_DEFAULT_URL
  const url = URL.canParse(given) ? new URL(given) : null
  const safe =
    url !== null &&
    (url.protocol === OPENSEND_HTTPS_SCHEME ||
      (url.protocol === OPENSEND_HTTP_SCHEME && OPENSEND_LOOPBACK_NAMES.includes(url.hostname)))
  if (!safe) throw invalid(OPENSEND_INVALID_ADDRESS)
  return given
}

const timeoutOf = (value: number | undefined): number => {
  if (value === undefined) return OPENSEND_TIMEOUT_MS
  if (!Number.isInteger(value) || value < 1 || value > OPENSEND_TIMEOUT_MAX) {
    throw invalid(OPENSEND_INVALID_TIMEOUT)
  }
  return value
}

const retriesOf = (value: number | undefined): number => {
  if (value === undefined) return OPENSEND_RETRIES
  if (!Number.isInteger(value) || value < 0 || value > OPENSEND_RETRIES_MAX) {
    throw invalid(OPENSEND_INVALID_RETRIES)
  }
  return value
}

const inBrowser = (): boolean => OPENSEND_BROWSER_GLOBALS.every((name) => name in globalThis)

const configOf = (apiKey: string | undefined, options: OpenSendOptions): OpenSendConfig => {
  if (inBrowser()) throw missing(OPENSEND_BROWSER_REFUSED, OPENSEND_ERROR_CODES.BROWSER)
  const key = (apiKey ?? fromEnv(OPENSEND_KEY_ENV) ?? '').trim()
  if (!key) throw missing(OPENSEND_MISSING_KEY, OPENSEND_ERROR_CODES.MISSING_KEY)
  if (!OPENSEND_KEY_PATTERN.test(key)) throw invalid(OPENSEND_INVALID_KEY)
  const given = (options.baseUrl ?? fromEnv(OPENSEND_URL_ENV) ?? '')
    .trim()
    .replace(OPENSEND_TRAILING_SLASHES, '')
  return {
    apiKey: key,
    baseUrl: addressOf(given),
    fetch: options.fetch ?? ((input, init) => fetch(input, init)),
    timeoutMs: timeoutOf(options.timeoutMs),
    maxRetries: retriesOf(options.maxRetries),
  }
}

const namespacesOf = (config: OpenSendConfig): OpenSendNamespaces => {
  const namespaces: OpenSendNamespaces = {}
  for (const method of OPENSEND_METHODS) {
    const calls = namespaces[method.namespace] ?? {}
    calls[method.call] = Object.assign((...args: unknown[]) => sent(config, method, args), {
      [OPENSEND_METHOD_KEY]: method.name,
    })
    namespaces[method.namespace] = calls
  }
  return namespaces
}

export const createOpenSend = (
  apiKey?: string,
  options: OpenSendOptions = {},
): OpenSendClient => namespacesOf(configOf(apiKey, options)) as unknown as OpenSendClient

class OpenSendBase {
  constructor(apiKey?: string, options: OpenSendOptions = {}) {
    Object.assign(this, namespacesOf(configOf(apiKey, options)))
  }
}

export class OpenSend extends (OpenSendBase as unknown as OpenSendConstructor) {}
