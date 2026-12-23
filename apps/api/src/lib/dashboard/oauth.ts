import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_CHALLENGE,
  DASHBOARD_NAME_MAX,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import {
  DASHBOARD_OAUTH_AUTH_METHOD,
  DASHBOARD_OAUTH_BAD_BODY,
  DASHBOARD_OAUTH_BAD_CHALLENGE,
  DASHBOARD_OAUTH_BAD_CLIENT,
  DASHBOARD_OAUTH_BAD_CODE,
  DASHBOARD_OAUTH_BAD_EXCHANGE,
  DASHBOARD_OAUTH_BAD_GRANT_TYPE,
  DASHBOARD_OAUTH_BAD_NAME,
  DASHBOARD_OAUTH_BAD_REDIRECT,
  DASHBOARD_OAUTH_BAD_REDIRECTS,
  DASHBOARD_OAUTH_BAD_REQUEST,
  DASHBOARD_OAUTH_BAD_RESPONSE_TYPE,
  DASHBOARD_OAUTH_BAD_SCOPE,
  DASHBOARD_OAUTH_BAD_STATE,
  DASHBOARD_OAUTH_BAD_VERIFIER,
  DASHBOARD_OAUTH_BEARER_METHOD,
  DASHBOARD_OAUTH_CHALLENGE,
  DASHBOARD_OAUTH_CHALLENGE_PARAM,
  DASHBOARD_OAUTH_CLIENT_PURPOSE,
  DASHBOARD_OAUTH_CODE_PREFIX,
  DASHBOARD_OAUTH_DASH,
  DASHBOARD_OAUTH_DEFAULT_ACCESS,
  DASHBOARD_OAUTH_DENIED,
  DASHBOARD_OAUTH_ERRORS,
  DASHBOARD_OAUTH_GRANT_TTL_MS,
  DASHBOARD_OAUTH_GRANT_TYPE,
  DASHBOARD_OAUTH_CODE_BUSY,
  DASHBOARD_OAUTH_CODE_NEEDED,
  DASHBOARD_OAUTH_CODE_WRONG,
  DASHBOARD_OAUTH_GRANTOR_GONE,
  DASHBOARD_PROGRAM_HOUR_SECONDS,
  DASHBOARD_OAUTH_HIDDEN,
  DASHBOARD_OAUTH_LOOK_ALIKES,
  DASHBOARD_OAUTH_HTTP,
  DASHBOARD_OAUTH_HTTPS,
  DASHBOARD_OAUTH_LOOPBACK_HOSTS,
  DASHBOARD_OAUTH_MS_PER_SECOND,
  DASHBOARD_OAUTH_NAME_FORM,
  DASHBOARD_OAUTH_NAME_NOISE,
  DASHBOARD_OAUTH_NOT_ALLOWED,
  DASHBOARD_OAUTH_NOT_CONFIGURED,
  DASHBOARD_OAUTH_PADDING,
  DASHBOARD_OAUTH_PARAMS,
  DASHBOARD_OAUTH_PKCE_METHOD,
  DASHBOARD_OAUTH_PLUS,
  DASHBOARD_OAUTH_REDIRECT_MAX,
  DASHBOARD_OAUTH_REDIRECTS_MAX,
  DASHBOARD_OAUTH_REMOTE_ACCESS,
  DASHBOARD_OAUTH_REQUEST_PURPOSE,
  DASHBOARD_OAUTH_REQUEST_TTL_MS,
  DASHBOARD_OAUTH_RESOURCE_NAME_SUFFIX,
  DASHBOARD_OAUTH_RESPONSE_TYPE,
  DASHBOARD_OAUTH_SCOPES,
  DASHBOARD_OAUTH_SEPARATOR,
  DASHBOARD_OAUTH_SHOWN_CUT,
  DASHBOARD_OAUTH_SHOWN_MAX,
  DASHBOARD_OAUTH_SHOWN_SPACE,
  DASHBOARD_OAUTH_SIGNED_OUT,
  DASHBOARD_OAUTH_SLASH,
  DASHBOARD_OAUTH_SPACES,
  DASHBOARD_OAUTH_STATE_MAX,
  DASHBOARD_OAUTH_TOKEN_MAX,
  DASHBOARD_OAUTH_TOKEN_TYPE,
  DASHBOARD_OAUTH_UNDERSCORE,
  DASHBOARD_OAUTH_UNNAMED,
  DASHBOARD_OAUTH_UNSAFE_SCHEMES,
  DASHBOARD_OAUTH_VERIFIER,
} from '#api/constants/dashboard-oauth'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_KEY_ACCESS,
  DASHBOARD_MODES,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { DOCS_PATHS } from '#api/constants/docs-paths'
import {
  chatgptAddressOf,
  mcpAddressOf,
  resourceMetadataAddressOf,
} from '#api/constants/mcp-address'
import { PRODUCT_NAME } from '#api/constants/product-config'
import {
  DASHBOARD_PROGRAM_HOUR_MS,
  DASHBOARD_TWO_FACTOR_CHECKS,
  dashboardProgramKeyName,
} from '#api/constants/dashboard-two-factor'
import { getAccount } from '#api/lib/dashboard/account'
import { createApiKey, expiredKeysRemoved } from '#api/lib/dashboard/api-keys'
import { programsAsked, twoFactorConfirmed } from '#api/lib/dashboard/two-factor'
import { keyMakerOf, roleMakesKeys } from '#api/lib/dashboard/membership'
import { sameText } from '#api/lib/dashboard/seal'
import { isMcpPath } from '#api/lib/dashboard/mcp-route'
import type {
  DashboardContext,
  DashboardMemberRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardOauthAnswer,
  DashboardOauthAuthorized,
  DashboardOauthClient,
  DashboardOauthFailureBody,
  DashboardOauthGrantRow,
  DashboardOauthIssued,
  DashboardOauthRegistered,
  DashboardOauthRequest,
  DashboardOauthRequestView,
  DashboardOauthResourceMetadata,
  DashboardOauthServerMetadata,
} from '#api/types/interfaces/dashboard-oauth'
import type { DashboardOauthErrorCode } from '#api/types/types/dashboard-oauth'
import type { DashboardTwoFactorConfirm } from '#api/types/types/dashboard-two-factor'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const textOf = (value: unknown): string => (typeof value === 'string' ? value : '')

export const oauthFailure = (
  error: DashboardOauthErrorCode,
  description: string,
): DashboardOauthFailureBody => ({ error, error_description: description })

const encoded = (text: string): string => {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replace(DASHBOARD_OAUTH_PLUS, '-')
    .replace(DASHBOARD_OAUTH_SLASH, '_')
    .replace(DASHBOARD_OAUTH_PADDING, '')
}

const encodedBytes = (bytes: Uint8Array): string => {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replace(DASHBOARD_OAUTH_PLUS, '-')
    .replace(DASHBOARD_OAUTH_SLASH, '_')
    .replace(DASHBOARD_OAUTH_PADDING, '')
}

const decoded = (text: string): string | null => {
  try {
    const binary = atob(
      text.replace(DASHBOARD_OAUTH_DASH, '+').replace(DASHBOARD_OAUTH_UNDERSCORE, '/'),
    )
    return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
  } catch {
    return null
  }
}

const signedToken = async (
  ports: DashboardPorts,
  purpose: string,
  claims: unknown,
): Promise<string | null> => {
  const body = encoded(JSON.stringify(claims))
  const signature = await ports.sign(`${purpose}${body}`)
  return signature ? `${body}${DASHBOARD_OAUTH_SEPARATOR}${signature}` : null
}

const claimsOf = async (
  ports: DashboardPorts,
  purpose: string,
  token: string,
): Promise<Record<string, unknown> | null> => {
  if (!token || token.length > DASHBOARD_OAUTH_TOKEN_MAX) return null
  const cut = token.lastIndexOf(DASHBOARD_OAUTH_SEPARATOR)
  if (cut <= 0) return null
  const body = token.slice(0, cut)
  const expected = await ports.sign(`${purpose}${body}`)
  if (!expected || !sameText(expected, token.slice(cut + 1))) return null
  const text = decoded(body)
  if (text === null) return null
  try {
    const parsed: unknown = JSON.parse(text)
    return isRecord(parsed) ? parsed : null
  } catch {
    return null
  }
}

const urlOf = (text: string): URL | null => {
  try {
    return new URL(text)
  } catch {
    return null
  }
}

const isLoopback = (url: URL): boolean =>
  url.protocol === DASHBOARD_OAUTH_HTTP && DASHBOARD_OAUTH_LOOPBACK_HOSTS.includes(url.hostname)

export const oauthRedirectAccepted = (text: string): boolean => {
  if (text.length > DASHBOARD_OAUTH_REDIRECT_MAX) return false
  const url = urlOf(text)
  if (!url || url.hash || DASHBOARD_OAUTH_UNSAFE_SCHEMES.includes(url.protocol)) return false
  if (url.protocol === DASHBOARD_OAUTH_HTTP) return isLoopback(url)
  return url.protocol === DASHBOARD_OAUTH_HTTPS || url.protocol.length > 1
}

const sameRedirect = (registered: string, given: string): boolean => {
  if (registered === given) return true
  const left = urlOf(registered)
  const right = urlOf(given)
  if (!left || !right || !isLoopback(left) || !isLoopback(right)) return false
  return (
    left.hostname === right.hostname &&
    left.pathname === right.pathname &&
    left.search === right.search
  )
}

const withParams = (address: string, params: Record<string, string>): string => {
  const url = new URL(address)
  for (const [name, value] of Object.entries(params)) url.searchParams.set(name, value)
  return url.toString()
}

const isApp = (url: URL): boolean =>
  url.protocol !== DASHBOARD_OAUTH_HTTP && url.protocol !== DASHBOARD_OAUTH_HTTPS

const shownRedirect = (url: URL): string => {
  if (!isApp(url)) return url.host
  const whole = `${url.protocol}${url.host ? `//${url.host}` : url.pathname}`
  const shown = whole.replace(DASHBOARD_OAUTH_SPACES, DASHBOARD_OAUTH_SHOWN_SPACE)
  return shown.length > DASHBOARD_OAUTH_SHOWN_MAX
    ? `${shown.slice(0, DASHBOARD_OAUTH_SHOWN_MAX)}${DASHBOARD_OAUTH_SHOWN_CUT}`
    : shown
}

const isLoopbackText = (text: string): boolean => {
  const url = urlOf(text)
  return url !== null && isLoopback(url)
}

const cleanName = (given: unknown): string =>
  textOf(given)
    .replace(DASHBOARD_OAUTH_HIDDEN, '')
    .replace(DASHBOARD_OAUTH_SPACES, ' ')
    .trim()
    .slice(0, DASHBOARD_NAME_MAX) || DASHBOARD_OAUTH_UNNAMED

const foldedName = (text: string): string =>
  [...text.normalize(DASHBOARD_OAUTH_NAME_FORM).toLowerCase().replace(DASHBOARD_OAUTH_NAME_NOISE, '')]
    .map((letter) => DASHBOARD_OAUTH_LOOK_ALIKES[letter] ?? letter)
    .join('')

const claimsProduct = (name: string): boolean =>
  foldedName(name).includes(foldedName(PRODUCT_NAME))

const accessOf = (value: unknown): DashboardKeyAccessLevel | null => {
  if (value === DASHBOARD_KEY_ACCESS.FULL) return DASHBOARD_KEY_ACCESS.FULL
  if (value === DASHBOARD_KEY_ACCESS.SENDING) return DASHBOARD_KEY_ACCESS.SENDING
  return null
}

const scopeAccessOf = (scope: string): DashboardKeyAccessLevel | null => {
  const words = scope.split(DASHBOARD_OAUTH_SPACES).filter(Boolean)
  if (words.length === 0) return DASHBOARD_OAUTH_DEFAULT_ACCESS
  if (words.includes(DASHBOARD_KEY_ACCESS.FULL)) return DASHBOARD_KEY_ACCESS.FULL
  if (words.includes(DASHBOARD_KEY_ACCESS.SENDING)) return DASHBOARD_KEY_ACCESS.SENDING
  return null
}

const shutTo = async (
  store: DashboardStore,
  workspaceId: string,
  twoFactor: boolean,
): Promise<boolean> =>
  !twoFactor &&
  (await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId))?.requireTwoFactor ===
    true

export const oauthIssuerOf = (ports: DashboardPorts, address: string): string =>
  ports.apiUrl ?? new URL(address).origin

const oauthResourceOf = (issuer: string, path: string): string => {
  if (path === API_PATHS.DASHBOARD_MCP) return mcpAddressOf(issuer)
  if (path === API_PATHS.DASHBOARD_MCP_CHATGPT) return chatgptAddressOf(issuer)
  return path === API_PATHS.DASHBOARD_MCP_BEFORE ? `${issuer}${path}` : issuer
}

export const oauthChallenge = (issuer: string, path: string): string =>
  `${DASHBOARD_CHALLENGE} ${DASHBOARD_OAUTH_CHALLENGE_PARAM}="${resourceMetadataAddressOf(
    oauthResourceOf(issuer, path),
  )}"`

export const oauthServerMetadata = (
  issuer: string,
  siteUrl: string | null,
): DashboardOauthServerMetadata => ({
  issuer,
  authorization_endpoint: `${issuer}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}`,
  token_endpoint: `${issuer}${API_PATHS.DASHBOARD_OAUTH_TOKEN}`,
  registration_endpoint: `${issuer}${API_PATHS.DASHBOARD_OAUTH_REGISTER}`,
  response_types_supported: [DASHBOARD_OAUTH_RESPONSE_TYPE],
  grant_types_supported: [DASHBOARD_OAUTH_GRANT_TYPE],
  code_challenge_methods_supported: [DASHBOARD_OAUTH_PKCE_METHOD],
  token_endpoint_auth_methods_supported: [DASHBOARD_OAUTH_AUTH_METHOD],
  scopes_supported: [...DASHBOARD_OAUTH_SCOPES],
  service_documentation: `${siteUrl ?? issuer}${DOCS_PATHS.MCP}`,
})

export const oauthResourceMetadata = (
  issuer: string,
  path: string,
): DashboardOauthResourceMetadata => ({
  resource: oauthResourceOf(issuer, path),
  authorization_servers: [issuer],
  bearer_methods_supported: [DASHBOARD_OAUTH_BEARER_METHOD],
  scopes_supported: [...DASHBOARD_OAUTH_SCOPES],
  resource_name: isMcpPath(path)
    ? PRODUCT_NAME
    : `${PRODUCT_NAME}${DASHBOARD_OAUTH_RESOURCE_NAME_SUFFIX}`,
})

const registrationFailure = (
  status: number,
  error: DashboardOauthErrorCode,
  description: string,
): DashboardOauthRegistered => ({ status, body: oauthFailure(error, description) })

export const registerOauthClient = async (
  ports: DashboardPorts,
  body: unknown,
): Promise<DashboardOauthRegistered> => {
  if (!isRecord(body)) {
    return registrationFailure(400, DASHBOARD_OAUTH_ERRORS.INVALID_CLIENT_METADATA, DASHBOARD_OAUTH_BAD_BODY)
  }
  const given = body.redirect_uris
  const redirects = Array.isArray(given) ? given.filter((uri) => typeof uri === 'string') : []
  if (
    redirects.length === 0 ||
    redirects.length !== (Array.isArray(given) ? given.length : 0) ||
    redirects.length > DASHBOARD_OAUTH_REDIRECTS_MAX ||
    !redirects.every(oauthRedirectAccepted)
  ) {
    return registrationFailure(400, DASHBOARD_OAUTH_ERRORS.INVALID_REDIRECT_URI, DASHBOARD_OAUTH_BAD_REDIRECTS)
  }
  const now = ports.now()
  const name = cleanName(body.client_name)
  if (claimsProduct(name) && !redirects.every(isLoopbackText)) {
    return registrationFailure(400, DASHBOARD_OAUTH_ERRORS.INVALID_CLIENT_METADATA, DASHBOARD_OAUTH_BAD_NAME)
  }
  const clientId = await signedToken(ports, DASHBOARD_OAUTH_CLIENT_PURPOSE, { n: name, r: redirects })
  if (!clientId) {
    return registrationFailure(503, DASHBOARD_OAUTH_ERRORS.TEMPORARILY_UNAVAILABLE, DASHBOARD_OAUTH_NOT_CONFIGURED)
  }
  return {
    status: 201,
    body: {
      client_id: clientId,
      client_id_issued_at: Math.floor(now / DASHBOARD_OAUTH_MS_PER_SECOND),
      client_name: name,
      redirect_uris: redirects,
      grant_types: [DASHBOARD_OAUTH_GRANT_TYPE],
      response_types: [DASHBOARD_OAUTH_RESPONSE_TYPE],
      token_endpoint_auth_method: DASHBOARD_OAUTH_AUTH_METHOD,
    },
  }
}

export const oauthClientOf = async (
  ports: DashboardPorts,
  clientId: string,
): Promise<DashboardOauthClient | null> => {
  const claims = await claimsOf(ports, DASHBOARD_OAUTH_CLIENT_PURPOSE, clientId)
  if (!claims || typeof claims.n !== 'string' || !Array.isArray(claims.r)) return null
  const redirects = claims.r.filter((uri) => typeof uri === 'string')
  return redirects.length === claims.r.length ? { name: claims.n, redirectUris: redirects } : null
}

export const authorizeOauth = async (
  ports: DashboardPorts,
  query: URLSearchParams,
): Promise<DashboardOauthAuthorized> => {
  const clientId = query.get(DASHBOARD_OAUTH_PARAMS.CLIENT_ID) ?? ''
  const client = await oauthClientOf(ports, clientId)
  if (!client) {
    return {
      location: null,
      failure: oauthFailure(DASHBOARD_OAUTH_ERRORS.INVALID_CLIENT, DASHBOARD_OAUTH_BAD_CLIENT),
    }
  }
  const [only] = client.redirectUris
  const redirectUri =
    query.get(DASHBOARD_OAUTH_PARAMS.REDIRECT_URI) ??
    (client.redirectUris.length === 1 && only ? only : '')
  if (!redirectUri || !client.redirectUris.some((registered) => sameRedirect(registered, redirectUri))) {
    return {
      location: null,
      failure: oauthFailure(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_REDIRECT),
    }
  }
  const state = query.get(DASHBOARD_OAUTH_PARAMS.STATE)
  const kept: Record<string, string> = state ? { [DASHBOARD_OAUTH_PARAMS.STATE]: state } : {}
  const local = isLoopbackText(redirectUri)
  const back = (error: DashboardOauthErrorCode, description: string): DashboardOauthAuthorized =>
    local
      ? {
          location: withParams(redirectUri, {
            [DASHBOARD_OAUTH_PARAMS.ERROR]: error,
            [DASHBOARD_OAUTH_PARAMS.ERROR_DESCRIPTION]: description,
            ...kept,
          }),
          failure: null,
        }
      : { location: null, failure: oauthFailure(error, description) }
  if (query.get(DASHBOARD_OAUTH_PARAMS.RESPONSE_TYPE) !== DASHBOARD_OAUTH_RESPONSE_TYPE) {
    return back(DASHBOARD_OAUTH_ERRORS.UNSUPPORTED_RESPONSE_TYPE, DASHBOARD_OAUTH_BAD_RESPONSE_TYPE)
  }
  const challenge = query.get(DASHBOARD_OAUTH_PARAMS.CODE_CHALLENGE) ?? ''
  if (
    query.get(DASHBOARD_OAUTH_PARAMS.CODE_CHALLENGE_METHOD) !== DASHBOARD_OAUTH_PKCE_METHOD ||
    !DASHBOARD_OAUTH_CHALLENGE.test(challenge)
  ) {
    return back(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_CHALLENGE)
  }
  if (state && state.length > DASHBOARD_OAUTH_STATE_MAX) {
    return back(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_STATE)
  }
  const access = scopeAccessOf(query.get(DASHBOARD_OAUTH_PARAMS.SCOPE) ?? '')
  if (!access) return back(DASHBOARD_OAUTH_ERRORS.INVALID_SCOPE, DASHBOARD_OAUTH_BAD_SCOPE)
  const request = ports.appUrl
    ? await signedToken(ports, DASHBOARD_OAUTH_REQUEST_PURPOSE, {
        c: clientId,
        n: client.name,
        u: redirectUri,
        s: state,
        p: challenge,
        a: access,
        e: ports.now() + DASHBOARD_OAUTH_REQUEST_TTL_MS,
      })
    : null
  if (!request || !ports.appUrl) {
    return back(DASHBOARD_OAUTH_ERRORS.TEMPORARILY_UNAVAILABLE, DASHBOARD_OAUTH_NOT_CONFIGURED)
  }
  return {
    location: `${ports.appUrl}${APP_PATHS.DASHBOARD_AUTHORIZE}?${DASHBOARD_OAUTH_PARAMS.REQUEST}=${encodeURIComponent(request)}`,
    failure: null,
  }
}

export const oauthRequestOf = async (
  ports: DashboardPorts,
  token: string,
): Promise<DashboardOauthRequest | null> => {
  const claims = await claimsOf(ports, DASHBOARD_OAUTH_REQUEST_PURPOSE, token)
  if (!claims) return null
  const access = accessOf(claims.a)
  if (
    typeof claims.c !== 'string' ||
    typeof claims.n !== 'string' ||
    typeof claims.u !== 'string' ||
    typeof claims.p !== 'string' ||
    typeof claims.e !== 'number' ||
    !access ||
    claims.e < ports.now()
  ) {
    return null
  }
  return {
    clientId: claims.c,
    clientName: claims.n,
    redirectUri: claims.u,
    state: typeof claims.s === 'string' ? claims.s : null,
    codeChallenge: claims.p,
    access,
    expiresAt: claims.e,
  }
}

const proposedAccessOf = (request: DashboardOauthRequest): DashboardKeyAccessLevel =>
  isLoopbackText(request.redirectUri) ? request.access : DASHBOARD_OAUTH_REMOTE_ACCESS

const askedFor = async (person: DashboardContext): Promise<boolean> =>
  person.actor.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
  person.actor.userId !== null &&
  (await programsAsked(person.store, person.actor.userId))

const personOf = (context: DashboardContext | null): DashboardContext | null =>
  context &&
  (context.actor.kind === DASHBOARD_ACTOR_KINDS.SESSION ||
    context.actor.kind === DASHBOARD_ACTOR_KINDS.DEMO)
    ? context
    : null

export const oauthRequestView = async (
  ports: DashboardPorts,
  token: string,
  context: DashboardContext | null,
): Promise<DashboardOauthRequestView | null> => {
  const request = await oauthRequestOf(ports, token)
  if (!request) return null
  const redirect = urlOf(request.redirectUri)
  const person = personOf(context)
  const account = person ? await getAccount(person) : null
  return {
    client: request.clientName,
    redirectHost: redirect ? shownRedirect(redirect) : request.redirectUri,
    local: redirect ? isLoopback(redirect) : false,
    app: redirect ? isApp(redirect) : false,
    access: proposedAccessOf(request),
    signedIn: person !== null,
    confirm: person ? await askedFor(person) : false,
    workspaces: await Promise.all(
      (account?.workspaces ?? []).map(async (workspace) => ({
        id: workspace.id,
        name: workspace.name,
        current: workspace.current,
        allowed:
          roleMakesKeys(workspace.role ?? null) &&
          !(person && (await shutTo(person.store, workspace.id, person.actor.twoFactor === true))),
      })),
    ),
  }
}

export const decideOauth = async (
  context: DashboardContext | null,
  body: unknown,
  confirm: DashboardTwoFactorConfirm,
): Promise<DashboardOauthAnswer> => {
  const person = personOf(context)
  if (!person) {
    return { status: 401, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED, DASHBOARD_OAUTH_SIGNED_OUT) }
  }
  const given = isRecord(body) ? body : {}
  const request = await oauthRequestOf(person.ports, textOf(given.request))
  if (!request) {
    return { status: 400, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_REQUEST) }
  }
  const kept: Record<string, string> = request.state
    ? { [DASHBOARD_OAUTH_PARAMS.STATE]: request.state }
    : {}
  if (given.allow !== true) {
    return {
      status: 200,
      body: {
        redirect: withParams(request.redirectUri, {
          [DASHBOARD_OAUTH_PARAMS.ERROR]: DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED,
          [DASHBOARD_OAUTH_PARAMS.ERROR_DESCRIPTION]: DASHBOARD_OAUTH_DENIED,
          ...kept,
        }),
      },
    }
  }
  const { actor, store, ports } = person
  if (
    textOf(given.workspaceId) !== actor.workspaceId ||
    !actor.scopes.includes(DASHBOARD_SCOPES.API_KEYS_WRITE)
  ) {
    return { status: 403, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED, DASHBOARD_OAUTH_NOT_ALLOWED) }
  }
  const asked = await askedFor(person)
  if (asked) {
    const typed = textOf(given.code).trim()
    if (!typed) {
      return { status: 422, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED, DASHBOARD_OAUTH_CODE_NEEDED) }
    }
    const check = await confirm({ id: actor.userId ?? '', email: actor.email }, typed)
    if (check === DASHBOARD_TWO_FACTOR_CHECKS.BLOCKED) {
      return { status: 429, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED, DASHBOARD_OAUTH_CODE_BUSY) }
    }
    if (check !== DASHBOARD_TWO_FACTOR_CHECKS.PASSED) {
      return { status: 422, body: oauthFailure(DASHBOARD_OAUTH_ERRORS.ACCESS_DENIED, DASHBOARD_OAUTH_CODE_WRONG) }
    }
  }
  const code = ports.secret(DASHBOARD_OAUTH_CODE_PREFIX)
  const now = ports.now()
  const grant: DashboardOauthGrantRow = {
    id: ports.id(DASHBOARD_ID_PREFIXES.OAUTH_GRANT),
    workspaceId: actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    hash: await ports.hash(code),
    clientId: request.clientId,
    clientName: request.clientName,
    redirectUri: request.redirectUri,
    codeChallenge: request.codeChallenge,
    access: accessOf(given.access) ?? proposedAccessOf(request),
    userId: actor.userId,
    expiresAt: now + DASHBOARD_OAUTH_GRANT_TTL_MS,
    keyLifetimeMs: asked ? DASHBOARD_PROGRAM_HOUR_MS : null,
  }
  await store.put(DASHBOARD_COLLECTIONS.OAUTH_GRANTS, grant)
  return {
    status: 200,
    body: {
      redirect: withParams(request.redirectUri, { [DASHBOARD_OAUTH_PARAMS.CODE]: code, ...kept }),
    },
  }
}

const challengeOf = async (verifier: string): Promise<string> =>
  encodedBytes(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  )

const tokenFailure = (error: DashboardOauthErrorCode, description: string): DashboardOauthIssued => ({
  status: 400,
  body: oauthFailure(error, description),
})

const grantorOf = async (
  store: DashboardStore,
  grant: DashboardOauthGrantRow,
): Promise<DashboardMemberRow | null> => {
  if (!grant.userId) return null
  const member = await keyMakerOf(store, grant.workspaceId, grant.userId)
  if (!member) return null
  const twoFactor = await twoFactorConfirmed(store, grant.userId)
  return (await shutTo(store, grant.workspaceId, twoFactor)) ? null : member
}

export const exchangeOauthCode = async (
  store: DashboardStore,
  ports: DashboardPorts,
  form: URLSearchParams,
): Promise<DashboardOauthIssued> => {
  if (form.get(DASHBOARD_OAUTH_PARAMS.GRANT_TYPE) !== DASHBOARD_OAUTH_GRANT_TYPE) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.UNSUPPORTED_GRANT_TYPE, DASHBOARD_OAUTH_BAD_GRANT_TYPE)
  }
  const code = form.get(DASHBOARD_OAUTH_PARAMS.CODE) ?? ''
  const verifier = form.get(DASHBOARD_OAUTH_PARAMS.CODE_VERIFIER) ?? ''
  if (!code || !DASHBOARD_OAUTH_VERIFIER.test(verifier)) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_VERIFIER)
  }
  const clientId = form.get(DASHBOARD_OAUTH_PARAMS.CLIENT_ID) ?? ''
  const redirectUri = form.get(DASHBOARD_OAUTH_PARAMS.REDIRECT_URI) ?? ''
  if (!clientId || !redirectUri) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_REQUEST, DASHBOARD_OAUTH_BAD_EXCHANGE)
  }
  const grant = await store.find(DASHBOARD_COLLECTIONS.OAUTH_GRANTS, 'hash', await ports.hash(code))
  if (!grant) return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_GRANT, DASHBOARD_OAUTH_BAD_CODE)
  const removed = await store.remove(DASHBOARD_COLLECTIONS.OAUTH_GRANTS, grant.workspaceId, grant.id)
  if (
    !removed ||
    grant.expiresAt < ports.now() ||
    clientId !== grant.clientId ||
    redirectUri !== grant.redirectUri
  ) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_GRANT, DASHBOARD_OAUTH_BAD_CODE)
  }
  if (!sameText(await challengeOf(verifier), grant.codeChallenge)) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_GRANT, DASHBOARD_OAUTH_BAD_VERIFIER)
  }
  const grantor = await grantorOf(store, grant)
  if (!grantor) {
    return tokenFailure(DASHBOARD_OAUTH_ERRORS.INVALID_GRANT, DASHBOARD_OAUTH_GRANTOR_GONE)
  }
  if (grant.keyLifetimeMs) await expiredKeysRemoved(store, grant.workspaceId, ports.now())
  const created = await createApiKey(
    {
      actor: {
        kind: DASHBOARD_ACTOR_KINDS.SESSION,
        workspaceId: grant.workspaceId,
        userId: grant.userId,
        keyId: null,
        name: grantor.name,
        email: grantor.email,
        image: null,
        role: grantor.role,
        scopes: DASHBOARD_ROLE_SCOPES[grantor.role],
        domainId: null,
        mode: DASHBOARD_MODES.LIVE,
      },
      store,
      ports,
    },
    {
      name: grant.keyLifetimeMs ? dashboardProgramKeyName(grant.clientName) : grant.clientName,
      access: grant.access,
      mode: DASHBOARD_MODES.LIVE,
    },
    grant.keyLifetimeMs ?? null,
    grant.userId,
  )
  return {
    status: 200,
    body: {
      access_token: created.token,
      token_type: DASHBOARD_OAUTH_TOKEN_TYPE,
      scope: grant.access,
      ...(grant.keyLifetimeMs ? { expires_in: DASHBOARD_PROGRAM_HOUR_SECONDS } : {}),
    },
  }
}
