import {
  OPENSEND_DEFAULT_URL,
  OPENSEND_ERROR_CODES,
  OPENSEND_KEY_ENV,
  OPENSEND_MISSING_KEY,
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

const fromEnv = (name: string): string | undefined =>
  typeof process === 'undefined' ? undefined : process.env[name]

const missing = (message: string, code: string): OpenSendError =>
  new OpenSendError(message, { status: null, code, type: null, requestId: null })

const configOf = (apiKey: string | undefined, options: OpenSendOptions): OpenSendConfig => {
  const key = (apiKey ?? fromEnv(OPENSEND_KEY_ENV) ?? '').trim()
  if (!key) throw missing(OPENSEND_MISSING_KEY, OPENSEND_ERROR_CODES.MISSING_KEY)
  const given = (options.baseUrl ?? fromEnv(OPENSEND_URL_ENV) ?? '')
    .trim()
    .replace(OPENSEND_TRAILING_SLASHES, '')
  return {
    apiKey: key,
    baseUrl: given || OPENSEND_DEFAULT_URL,
    fetch: options.fetch ?? ((input, init) => fetch(input, init)),
    timeoutMs: options.timeoutMs ?? OPENSEND_TIMEOUT_MS,
  }
}

const namespacesOf = (config: OpenSendConfig): OpenSendNamespaces => {
  const namespaces: OpenSendNamespaces = {}
  for (const method of OPENSEND_METHODS) {
    const calls = namespaces[method.namespace] ?? {}
    calls[method.call] = (...args: unknown[]) => sent(config, method, args)
    namespaces[method.namespace] = calls
  }
  return namespaces
}

export const createOpenSend = (
  apiKey?: string,
  options: OpenSendOptions = {},
): OpenSendClient => namespacesOf(configOf(apiKey, options)) as unknown as OpenSendClient

class OpenSendApi {
  constructor(apiKey?: string, options: OpenSendOptions = {}) {
    Object.assign(this, namespacesOf(configOf(apiKey, options)))
  }
}

export const OpenSend: OpenSendConstructor = OpenSendApi as unknown as OpenSendConstructor
