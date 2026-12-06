import {
  CLI_AGENT,
  CLI_EXITS,
  CLI_FLAGS,
  CLI_HTTP_SCHEME,
  CLI_KEY_SOURCES,
  CLI_LOOPBACK_NAMES,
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
import { CLI_HTTP_REFUSED, CLI_NOT_SIGNED_IN, cliNoProfile } from '#cli/constants/cli-copy'
import { lastOf } from '#cli/lib/args'
import { profileNamed, readConfig } from '#cli/lib/config'
import { CliError, usageError } from '#cli/lib/failure'
import type { CliIo, CliParsed, CliProfile, CliSession } from '#cli/types/interfaces/cli'
import {
  OPENSEND_DEFAULT_URL,
  OPENSEND_KEY_ENV,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_TRAILING_SLASHES,
  OPENSEND_URL_ENV,
} from '@open-send/sdk/constants/client'
import type { OpenSendConfig } from '@open-send/sdk/types/interfaces/client'
import type { OpenSendFetch } from '@open-send/sdk/types/types/client'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'

export const addressOf = (given: string | undefined): string =>
  (given ?? '').trim().replace(OPENSEND_TRAILING_SLASHES, '') || OPENSEND_DEFAULT_URL

export const checkedAddress = (address: string): string => {
  const url = URL.canParse(address) ? new URL(address) : null
  if (url && url.protocol === CLI_HTTP_SCHEME && !CLI_LOOPBACK_NAMES.includes(url.hostname)) {
    throw usageError(CLI_HTTP_REFUSED)
  }
  return address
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
  timeoutMs: OPENSEND_TIMEOUT_MS,
  agent: CLI_AGENT,
})

const fromProfile = (io: CliIo, name: string, profile: CliProfile): CliSession => ({
  profile: name,
  source: CLI_KEY_SOURCES.PROFILE,
  config: settingsOf(io, profile.apiKey, checkedAddress(addressOf(profile.baseUrl))),
})

export const sessionOf = async (io: CliIo, parsed: CliParsed): Promise<CliSession> => {
  const config = await readConfig(io)
  const chosen = lastOf(parsed, CLI_FLAGS.PROFILE)
  if (chosen !== undefined) {
    const profile = profileNamed(config, chosen)
    if (!profile) throw usageError(cliNoProfile(chosen))
    return fromProfile(io, chosen, profile)
  }
  const fromEnv = io.env[OPENSEND_KEY_ENV]?.trim()
  if (fromEnv) {
    return {
      profile: null,
      source: CLI_KEY_SOURCES.ENV,
      config: settingsOf(io, fromEnv, checkedAddress(addressOf(io.env[OPENSEND_URL_ENV]))),
    }
  }
  const active = config.active === undefined ? undefined : profileNamed(config, config.active)
  if (config.active !== undefined && active) return fromProfile(io, config.active, active)
  throw new CliError(CLI_NOT_SIGNED_IN, CLI_EXITS.AUTH)
}

export const addressFor = async (io: CliIo, parsed: CliParsed): Promise<string> => {
  try {
    return (await sessionOf(io, parsed)).config.baseUrl
  } catch (cause) {
    if (cause instanceof CliError && cause.exit === CLI_EXITS.AUTH) {
      return addressOf(io.env[OPENSEND_URL_ENV])
    }
    throw cause
  }
}
