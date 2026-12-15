import {
  CLI_AGENT,
  CLI_EXITS,
  CLI_FLAGS,
  CLI_KEY_SOURCES,
  CLI_MS_PER_SECOND,
  CLI_READ_VERB,
  CLI_REDIRECT_FROM,
  CLI_REDIRECT_TO,
  CLI_RETRY_AFTER_HEADER,
  CLI_RETRY_BASE_MS,
  CLI_RETRY_MAX_MS,
  CLI_RETRY_STATUSES,
  CLI_RETRY_TRIES,
} from '#cli/constants/cli'
import { CLI_NOT_SIGNED_IN, cliAddressRefused, cliNoProfile } from '#cli/constants/cli-copy'
import { lastOf } from '#cli/lib/args'
import { profileNamed, readConfig } from '#cli/lib/config'
import { CliError, redirectedAt, usageError } from '#cli/lib/failure'
import type {
  CliCredentials,
  CliIo,
  CliParsed,
  CliProfile,
  CliSession,
} from '#cli/types/interfaces/cli'
import {
  OPENSEND_DEFAULT_URL,
  OPENSEND_HTTPS_SCHEME,
  OPENSEND_HTTP_SCHEME,
  OPENSEND_INVALID_KEY,
  OPENSEND_KEY_ENV,
  OPENSEND_KEY_PATTERN,
  OPENSEND_LOOPBACK_NAMES,
  OPENSEND_RETRIES,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_TRAILING_SLASHES,
  OPENSEND_URL_ENV,
} from '@open-send/sdk/constants/client'
import { sent } from '@open-send/sdk/request'
import type { OpenSendConfig, OpenSendMethod } from '@open-send/sdk/types/interfaces/client'
import type { OpenSendFetch } from '@open-send/sdk/types/types/client'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'

export const addressOf = (given: string | undefined): string =>
  (given ?? '').trim().replace(OPENSEND_TRAILING_SLASHES, '') || OPENSEND_DEFAULT_URL

export const checkedAddress = (address: string): string => {
  const url = URL.canParse(address) ? new URL(address) : null
  const usable =
    url !== null &&
    (url.protocol === OPENSEND_HTTPS_SCHEME ||
      (url.protocol === OPENSEND_HTTP_SCHEME && OPENSEND_LOOPBACK_NAMES.includes(url.hostname)))
  if (!usable) throw usageError(cliAddressRefused(address))
  return address
}

export const checkedKey = (apiKey: string): string => {
  if (!OPENSEND_KEY_PATTERN.test(apiKey)) throw new CliError(OPENSEND_INVALID_KEY, CLI_EXITS.AUTH)
  return apiKey
}

export const siteOf = (address: string): string =>
  address === OPENSEND_DEFAULT_URL ? PRODUCT_SITE_URL : address

export const keysPageOf = (address: string): string =>
  `${siteOf(address)}${APP_PATHS.DASHBOARD_API_KEYS}`

export const redirected = (answer: Response): boolean =>
  answer.status >= CLI_REDIRECT_FROM && answer.status < CLI_REDIRECT_TO

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const waitOf = (answer: Response, tries: number): number => {
  const after = Number(answer.headers.get(CLI_RETRY_AFTER_HEADER))
  const asked = Number.isFinite(after) && after > 0 ? after * CLI_MS_PER_SECOND : 0
  return Math.min(asked || CLI_RETRY_BASE_MS * 2 ** (tries - 1), CLI_RETRY_MAX_MS)
}

const retrying =
  (io: CliIo, fetcher: OpenSendFetch): OpenSendFetch =>
  async (input, init) => {
    const reads = (init?.method ?? CLI_READ_VERB).toUpperCase() === CLI_READ_VERB
    let tries = 0
    for (;;) {
      const answer = await fetcher(input, init)
      tries += 1
      if (!reads || tries >= CLI_RETRY_TRIES || !CLI_RETRY_STATUSES.includes(answer.status)) {
        return answer
      }
      await (io.sleep ?? pause)(waitOf(answer, tries))
    }
  }

export const settingsOf = (io: CliIo, apiKey: string, baseUrl: string): OpenSendConfig => ({
  apiKey,
  baseUrl,
  fetch: retrying(io, io.fetch ?? ((input, init) => fetch(input, init))),
  timeoutMs: io.timeoutMs ?? OPENSEND_TIMEOUT_MS,
  maxRetries: OPENSEND_RETRIES,
  agent: CLI_AGENT,
})

export const called = async (
  config: OpenSendConfig,
  method: OpenSendMethod,
  args: readonly unknown[],
  redirectLine: (address: string) => string,
): Promise<unknown> => {
  try {
    return await sent(config, method, args)
  } catch (cause) {
    throw redirectedAt(cause, redirectLine(config.baseUrl))
  }
}

const savedAs = (name: string, profile: CliProfile): CliCredentials => ({
  profile: name,
  source: CLI_KEY_SOURCES.PROFILE,
  apiKey: profile.apiKey,
  baseUrl: checkedAddress(addressOf(profile.baseUrl)),
})

const credentialsOf = async (io: CliIo, parsed: CliParsed): Promise<CliCredentials | null> => {
  const chosen = lastOf(parsed, CLI_FLAGS.PROFILE)
  const fromEnv = io.env[OPENSEND_KEY_ENV]?.trim()
  if (chosen === undefined && fromEnv) {
    return {
      profile: null,
      source: CLI_KEY_SOURCES.ENV,
      apiKey: fromEnv,
      baseUrl: checkedAddress(addressOf(io.env[OPENSEND_URL_ENV])),
    }
  }
  const config = await readConfig(io)
  if (chosen !== undefined) {
    const profile = profileNamed(config, chosen)
    if (!profile) throw usageError(cliNoProfile(chosen))
    return savedAs(chosen, profile)
  }
  const active = config.active === undefined ? undefined : profileNamed(config, config.active)
  return config.active !== undefined && active ? savedAs(config.active, active) : null
}

export const sessionOf = async (io: CliIo, parsed: CliParsed): Promise<CliSession> => {
  const found = await credentialsOf(io, parsed)
  if (!found) throw new CliError(CLI_NOT_SIGNED_IN, CLI_EXITS.AUTH)
  return {
    profile: found.profile,
    source: found.source,
    config: settingsOf(io, checkedKey(found.apiKey), found.baseUrl),
  }
}

export const addressFor = async (io: CliIo, parsed: CliParsed): Promise<string> =>
  (await credentialsOf(io, parsed))?.baseUrl ?? checkedAddress(addressOf(io.env[OPENSEND_URL_ENV]))
