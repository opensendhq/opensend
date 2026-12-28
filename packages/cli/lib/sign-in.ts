import {
  CLI_BASE64_PADDING,
  CLI_BASE64_PLUS,
  CLI_BASE64_SLASH,
  CLI_DIGEST,
  CLI_EXITS,
  CLI_FLAGS,
  CLI_FORM_TYPE,
  CLI_LOGIN_WAIT_MS,
  CLI_LOOPBACK_HOST,
  CLI_LOOPBACK_ORIGIN,
  CLI_MISSING_STATUS,
  CLI_OAUTH_GRANT,
  CLI_OAUTH_RESPONSE,
  CLI_OAUTH_SCOPE,
  CLI_OK_STATUS,
  CLI_PKCE_BYTES,
  CLI_PKCE_METHOD,
  CLI_POST_VERB,
  CLI_JSON_TYPE,
  CLI_REDIRECT,
  CLI_STATE_BYTES,
  CLI_AGENT,
  CLI_SIGN_IN_ABSENT_STATUSES,
} from '#cli/constants/cli'
import {
  CLI_LOGIN_NO_CLIENT,
  CLI_LOGIN_NOT_OFFERED,
  CLI_LOGIN_TIMED_OUT,
  CLI_LOGIN_WAITING,
  CLI_PAGE_NOT_SIGNED_IN,
  CLI_PAGE_SIGNED_IN,
  cliClientName,
  cliLoginRedirected,
  cliLoginUnreachable,
  cliOpening,
  cliSignInRefused,
} from '#cli/constants/cli-copy'
import { CLI_PAGE_WAIT_MS } from '#cli/constants/cli-page'
import { CLI_PATHS } from '#cli/constants/cli-paths'
import { has } from '#cli/lib/args'
import { callbackHeaders, callbackPage } from '#cli/lib/callback-page'
import { CliError } from '#cli/lib/failure'
import { cleanText } from '#cli/lib/output'
import { redirected } from '#cli/lib/session'
import { isRecord } from '#cli/lib/values'
import type {
  CliCallback,
  CliCallbackServer,
  CliIo,
  CliParsed,
  CliPkce,
  CliPosted,
} from '#cli/types/interfaces/cli'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { DASHBOARD_OAUTH_PARAMS } from '@repo/api/constants/dashboard-oauth'
import type { OpenSendFetch } from '@open-send/sdk/types/types/client'
import { timingSafeEqual } from 'node:crypto'
import { createServer, type ServerResponse } from 'node:http'

const base64Url = (bytes: Uint8Array): string => {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replace(CLI_BASE64_PLUS, '-')
    .replace(CLI_BASE64_SLASH, '_')
    .replace(CLI_BASE64_PADDING, '')
}

const randomOf = (size: number): string => base64Url(crypto.getRandomValues(new Uint8Array(size)))

export const pkceOf = async (): Promise<CliPkce> => {
  const verifier = randomOf(CLI_PKCE_BYTES)
  const digest = await crypto.subtle.digest(CLI_DIGEST, new TextEncoder().encode(verifier))
  return { verifier, challenge: base64Url(new Uint8Array(digest)) }
}

const sameState = (given: string | null, state: string): boolean => {
  const encoder = new TextEncoder()
  const sent = encoder.encode(given ?? '')
  const kept = encoder.encode(state)
  return sent.length === kept.length && timingSafeEqual(sent, kept)
}

const callbackOf = (target: string, state: string): URL | null => {
  if (!URL.canParse(target, CLI_LOOPBACK_ORIGIN)) return null
  const url = new URL(target, CLI_LOOPBACK_ORIGIN)
  if (url.pathname !== CLI_PATHS.CALLBACK) return null
  return sameState(url.searchParams.get(DASHBOARD_OAUTH_PARAMS.STATE), state) ? url : null
}

const shown = (response: ServerResponse, page: string): Promise<void> =>
  new Promise((resolve) => {
    if (response.destroyed) {
      resolve()
      return
    }
    const limit = setTimeout(resolve, CLI_PAGE_WAIT_MS)
    const done = (): void => {
      clearTimeout(limit)
      resolve()
    }
    response.once('close', done)
    response.writeHead(CLI_OK_STATUS, callbackHeaders()).end(page, done)
  })

export const callbackServer = (state: string): Promise<CliCallbackServer> =>
  new Promise((resolve, reject) => {
    const settled: Array<(callback: CliCallback) => void> = []
    const waiting: ServerResponse[] = []
    const answer = new Promise<CliCallback>((done) => settled.push(done))
    const server = createServer((request, response) => {
      const url = callbackOf(request.url ?? '', state)
      if (!url) {
        response.writeHead(CLI_MISSING_STATUS).end()
        return
      }
      const code = url.searchParams.get(DASHBOARD_OAUTH_PARAMS.CODE)
      const error = url.searchParams.get(DASHBOARD_OAUTH_PARAMS.ERROR)
      waiting.push(response)
      for (const done of settled) done({ code, error })
    })
    server.once('error', reject)
    server.listen(0, CLI_LOOPBACK_HOST, () => {
      const address = server.address()
      resolve({
        port: typeof address === 'object' && address !== null ? address.port : 0,
        state,
        answer,
        show: async (copy) => {
          await Promise.all(waiting.map((response) => shown(response, callbackPage(copy))))
        },
        close: () => {
          server.closeAllConnections()
          server.close()
        },
      })
    })
  })

const posted = async (
  fetcher: OpenSendFetch,
  url: string,
  type: string,
  body: string,
): Promise<CliPosted> => {
  const origin = new URL(url).origin
  let answer: Response
  try {
    answer = await fetcher(url, {
      method: CLI_POST_VERB,
      headers: { 'content-type': type, accept: CLI_JSON_TYPE, 'user-agent': CLI_AGENT },
      body,
      redirect: CLI_REDIRECT,
    })
  } catch {
    throw new CliError(cliLoginUnreachable(origin), CLI_EXITS.UNREACHABLE)
  }
  if (redirected(answer)) throw new CliError(cliLoginRedirected(origin), CLI_EXITS.UNREACHABLE)
  return { status: answer.status, body: await answer.json().catch(() => null) }
}

const answered = (server: CliCallbackServer): Promise<CliCallback> => {
  const timer: Array<ReturnType<typeof setTimeout>> = []
  const late = new Promise<CliCallback>((_done, fail) => {
    timer.push(setTimeout(() => fail(new CliError(CLI_LOGIN_TIMED_OUT, CLI_EXITS.AUTH)), CLI_LOGIN_WAIT_MS))
  })
  return Promise.race([server.answer, late]).finally(() => {
    for (const handle of timer) clearTimeout(handle)
  })
}

const keyFrom = async (
  io: CliIo,
  parsed: CliParsed,
  address: string,
  fetcher: OpenSendFetch,
  server: CliCallbackServer,
): Promise<string> => {
  const redirect = `${CLI_LOOPBACK_ORIGIN}:${server.port}${CLI_PATHS.CALLBACK}`
  const registration = await posted(
    fetcher,
    `${address}${API_PATHS.DASHBOARD_OAUTH_REGISTER}`,
    CLI_JSON_TYPE,
    JSON.stringify({ client_name: cliClientName(io.machine ?? ''), redirect_uris: [redirect] }),
  )
  if (CLI_SIGN_IN_ABSENT_STATUSES.includes(registration.status)) {
    throw new CliError(CLI_LOGIN_NOT_OFFERED, CLI_EXITS.AUTH)
  }
  const registered = registration.body
  const clientId = isRecord(registered) && typeof registered.client_id === 'string' ? registered.client_id : ''
  if (!clientId) throw new CliError(CLI_LOGIN_NO_CLIENT, CLI_EXITS.UNREACHABLE)
  const { verifier, challenge } = await pkceOf()
  const query = new URLSearchParams({
    [DASHBOARD_OAUTH_PARAMS.RESPONSE_TYPE]: CLI_OAUTH_RESPONSE,
    [DASHBOARD_OAUTH_PARAMS.CLIENT_ID]: clientId,
    [DASHBOARD_OAUTH_PARAMS.REDIRECT_URI]: redirect,
    [DASHBOARD_OAUTH_PARAMS.CODE_CHALLENGE]: challenge,
    [DASHBOARD_OAUTH_PARAMS.CODE_CHALLENGE_METHOD]: CLI_PKCE_METHOD,
    [DASHBOARD_OAUTH_PARAMS.STATE]: server.state,
    [DASHBOARD_OAUTH_PARAMS.SCOPE]: CLI_OAUTH_SCOPE,
  })
  const url = `${address}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}?${query.toString()}`
  const opening = !has(parsed, CLI_FLAGS.NO_BROWSER) && io.openUrl !== undefined
  io.err(cliOpening(url, opening))
  if (opening && io.openUrl) io.openUrl(url).catch(() => false)
  io.err(CLI_LOGIN_WAITING)
  const callback = await answered(server)
  if (callback.error || !callback.code) {
    const refusal = cleanText(callback.error ?? CLI_OAUTH_RESPONSE)
    throw new CliError(cliSignInRefused(refusal), CLI_EXITS.AUTH)
  }
  const exchange = await posted(
    fetcher,
    `${address}${API_PATHS.DASHBOARD_OAUTH_TOKEN}`,
    CLI_FORM_TYPE,
    new URLSearchParams({
      [DASHBOARD_OAUTH_PARAMS.GRANT_TYPE]: CLI_OAUTH_GRANT,
      [DASHBOARD_OAUTH_PARAMS.CODE]: callback.code,
      [DASHBOARD_OAUTH_PARAMS.CODE_VERIFIER]: verifier,
      [DASHBOARD_OAUTH_PARAMS.CLIENT_ID]: clientId,
      [DASHBOARD_OAUTH_PARAMS.REDIRECT_URI]: redirect,
    }).toString(),
  )
  const issued = exchange.body
  if (isRecord(issued) && typeof issued.access_token === 'string') return issued.access_token
  const refusal =
    isRecord(issued) && typeof issued.error_description === 'string'
      ? issued.error_description
      : CLI_LOGIN_NO_CLIENT
  throw new CliError(cliSignInRefused(cleanText(refusal)), CLI_EXITS.AUTH)
}

export const browserSignIn = async <Kept>(
  io: CliIo,
  parsed: CliParsed,
  address: string,
  fetcher: OpenSendFetch,
  keep: (key: string) => Promise<Kept>,
): Promise<Kept> => {
  const server = await callbackServer(randomOf(CLI_STATE_BYTES))
  try {
    const kept = await keep(await keyFrom(io, parsed, address, fetcher, server))
    await server.show(CLI_PAGE_SIGNED_IN)
    return kept
  } catch (cause) {
    await server.show(CLI_PAGE_NOT_SIGNED_IN)
    throw cause
  } finally {
    server.close()
  }
}
