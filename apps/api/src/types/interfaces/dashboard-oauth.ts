import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardOauthErrorCode } from '#api/types/types/dashboard-oauth'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

export interface DashboardOauthErrorCodes {
  INVALID_REQUEST: 'invalid_request'
  INVALID_CLIENT: 'invalid_client'
  INVALID_GRANT: 'invalid_grant'
  UNSUPPORTED_GRANT_TYPE: 'unsupported_grant_type'
  UNSUPPORTED_RESPONSE_TYPE: 'unsupported_response_type'
  INVALID_SCOPE: 'invalid_scope'
  ACCESS_DENIED: 'access_denied'
  INVALID_REDIRECT_URI: 'invalid_redirect_uri'
  INVALID_CLIENT_METADATA: 'invalid_client_metadata'
  TEMPORARILY_UNAVAILABLE: 'temporarily_unavailable'
}

export interface DashboardOauthParams {
  RESPONSE_TYPE: 'response_type'
  CLIENT_ID: 'client_id'
  REDIRECT_URI: 'redirect_uri'
  STATE: 'state'
  CODE_CHALLENGE: 'code_challenge'
  CODE_CHALLENGE_METHOD: 'code_challenge_method'
  SCOPE: 'scope'
  CODE: 'code'
  CODE_VERIFIER: 'code_verifier'
  GRANT_TYPE: 'grant_type'
  ERROR: 'error'
  ERROR_DESCRIPTION: 'error_description'
  REQUEST: 'request'
}

export interface DashboardOauthClient {
  name: string
  redirectUris: string[]
}

export interface DashboardOauthRequest {
  clientId: string
  clientName: string
  redirectUri: string
  state: string | null
  codeChallenge: string
  access: DashboardKeyAccessLevel
  expiresAt: number
}

export interface DashboardOauthGrantRow extends DashboardRow {
  hash: string
  clientId: string
  clientName: string
  redirectUri: string
  codeChallenge: string
  access: DashboardKeyAccessLevel
  userId: string | null
  expiresAt: number
  keyLifetimeMs?: number | null
}

export interface DashboardOauthFailureBody {
  error: DashboardOauthErrorCode
  error_description: string
}

export interface DashboardOauthTokenBody {
  access_token: string
  token_type: string
  scope: string
  expires_in?: number
}

export interface DashboardOauthRegistrationBody {
  client_id: string
  client_id_issued_at: number
  client_name: string
  redirect_uris: string[]
  grant_types: string[]
  response_types: string[]
  token_endpoint_auth_method: string
}

export interface DashboardOauthServerMetadata {
  issuer: string
  authorization_endpoint: string
  token_endpoint: string
  registration_endpoint: string
  response_types_supported: string[]
  grant_types_supported: string[]
  code_challenge_methods_supported: string[]
  token_endpoint_auth_methods_supported: string[]
  scopes_supported: string[]
  service_documentation: string
}

export interface DashboardOauthResourceMetadata {
  resource: string
  authorization_servers: string[]
  bearer_methods_supported: string[]
  scopes_supported: string[]
  resource_name: string
}

export interface DashboardOauthWorkspace {
  id: string
  name: string
  current: boolean
  allowed: boolean
}

export interface DashboardOauthParty {
  client: string
  redirectHost: string
  local: boolean
  app: boolean
}

export interface DashboardOauthRequestView extends DashboardOauthParty {
  access: DashboardKeyAccessLevel
  signedIn: boolean
  confirm: boolean
  workspaces: DashboardOauthWorkspace[]
}

export interface DashboardOauthDecision {
  request: string
  workspaceId: string
  access: DashboardKeyAccessLevel
  allow: boolean
  code?: string
}

export interface DashboardOauthDecided {
  redirect: string
}

export interface DashboardOauthAnswer {
  status: number
  body: DashboardOauthDecided | DashboardOauthFailureBody
}

export interface DashboardOauthIssued {
  status: number
  body: DashboardOauthTokenBody | DashboardOauthFailureBody
}

export interface DashboardOauthRegistered {
  status: number
  body: DashboardOauthRegistrationBody | DashboardOauthFailureBody
}

export interface DashboardOauthAuthorized {
  location: string | null
  failure: DashboardOauthFailureBody | null
}
