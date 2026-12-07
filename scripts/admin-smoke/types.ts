export interface AdminSmokePaths {
  UNKNOWN: string
  LINE_BREAK: string
  ACCESS_LOGIN: string
}

export interface SmokeAddressKinds {
  PANEL: 'panel'
  API: 'api'
}

export type SmokeAddressKind = SmokeAddressKinds[keyof SmokeAddressKinds]

export interface SmokeMethods {
  GET: 'GET'
  HEAD: 'HEAD'
  POST: 'POST'
  DELETE: 'DELETE'
  OPTIONS: 'OPTIONS'
}

export type SmokeMethod = SmokeMethods[keyof SmokeMethods]

export interface SmokeRoute {
  address: SmokeAddressKind
  method: SmokeMethod
  path: string
}

export interface SmokeTargets {
  panelOrigin: string
  apiOrigin: string
  foreignOrigin: string
  teamUrl: string
  audience: string
  worker: string
}

export interface SmokeCheckKinds {
  DNS: 'dns'
  PREFLIGHT: 'preflight'
  FOREIGN_PREFLIGHT: 'foreign preflight'
  SIGNED_OUT: 'signed out'
  REFUSED: 'refused'
  TOKEN: 'token'
}

export interface SmokeTokenKinds {
  FORGED: 'forged'
  UNSIGNED: 'unsigned'
  FOREIGN: 'foreign'
}

export type SmokeTokenKind = SmokeTokenKinds[keyof SmokeTokenKinds]

export interface SmokeCarriers {
  HEADER: 'header'
  COOKIE: 'cookie'
}

export type SmokeCarrier = SmokeCarriers[keyof SmokeCarriers]

export interface SmokeHeaders {
  ORIGIN: string
  REQUEST_METHOD: string
  REQUEST_HEADERS: string
  ALLOW_ORIGIN: string
  ALLOW_CREDENTIALS: string
  ALLOW_HEADERS: string
  ALLOW_METHODS: string
  EXPOSE_HEADERS: string
  CONTENT_TYPE: string
  LOCATION: string
  COOKIE: string
}

export interface SmokeMessages {
  WORKER_ANSWERED: string
  NO_LOCATION: string
  REFUSAL_JSON: string
  NEVER_SENT: string
  NO_DNS_ANSWER: string
  DNS_FAILED: string
  NOT_SENT: string
  REQUEST_FAILED: string
  ANSWER_UNREAD: string
  CHECKS_FAILED: string
  CHECKS_PASSED: string
  FROM_OUTSIDE: string
  OK: string
  FAIL: string
  TRIES: string
  CRASHED: string
}

export interface SmokeStatuses {
  PREFLIGHT: number
  SIGN_IN: number
  REFUSED: number
}

export interface SmokeRetries {
  ANY_PROBLEM: 'any problem'
  FAILED_REQUEST: 'failed request'
}

export type SmokeRetry = SmokeRetries[keyof SmokeRetries]

export interface SmokeDnsStates {
  ANSWERED: 'answered'
  NONE: 'none'
  FAILED: 'failed'
}

export type SmokeDnsState = SmokeDnsStates[keyof SmokeDnsStates]

export interface SmokeTokenClaims {
  audience: string
  teamUrl: string
}

export interface SmokeTokenHeader {
  alg: string
  kid: string
  typ: string
}

export interface SmokeCheck {
  id: string
  ok: boolean
  problems: string[]
  tries: number
}

export interface SmokeProbe {
  id: string
  host: string
  attempts: number
  retry: SmokeRetry
  request: () => Request
  judge: (response: Response) => Promise<string[]>
}

export type SmokeProbeHead = Pick<SmokeProbe, 'id' | 'host' | 'attempts' | 'retry'>

export interface SmokePreflightNeed {
  header: string
  name: string
}

export interface SmokeAddress {
  host: string
  state: SmokeDnsState
  problem: string
  tries: number
}

export interface SmokeDeps {
  fetch: (request: Request) => Promise<Response>
  resolve: (host: string) => Promise<string[]>
  sleep: (ms: number) => Promise<unknown>
  say: (line: string) => void
}

export interface SmokeRun {
  addresses: SmokeAddress[]
  attached: boolean
  checks: SmokeCheck[]
  ok: boolean
}

export interface SmokeErrorWithCode {
  code?: unknown
}

export interface StandInSwitches {
  teamUrl?: string
  audience?: string
  refusalWithoutCors?: boolean
  refusalAsJson?: boolean
  refusalStatus?: number
  signInStatus?: number
  unguardedHosts?: string[]
  unguardedPath?: string
  unguardedMethod?: string
  tokenLetThrough?: SmokeTokenKind
  cookieLetThrough?: boolean
  preflightBlocked?: boolean
  preflightByAccess?: boolean
  workerPreflightStatus?: number
  workerOrigin?: string
  workerAnyOrigin?: boolean
  workerNoCredentials?: boolean
  workerNoRequestedWith?: boolean
  workerNoPost?: boolean
  workerNoExpose?: boolean
  staleWorkerPreflights?: number
  openFirstAnswers?: number
}

export interface StandInDns {
  answered: string[]
  failing: string[]
  failures: number
}

export interface StandInFlakyFetch {
  fetch: (request: Request) => Promise<Response>
  failed: number
}

export interface StandInCase {
  name: string
  switches: StandInSwitches
  failing: string[]
}

export interface SmokeEntryRun {
  code: number
  text: string
}

export interface StandInCalls {
  fetches: number
  lookups: string[]
}

export type SmokeRedirect = NonNullable<RequestInit['redirect']>
