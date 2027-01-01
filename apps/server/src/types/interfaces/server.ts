import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import type { SmtpLimits, SmtpRelay, SmtpSettings } from '#server/types/interfaces/smtp'
import type {
  ServerHostFacts,
  ServerLogLevel,
  ServerLookup,
  ServerSending,
} from '#server/types/types/server'

export interface ServerEnvNames {
  URL: 'SERVER_URL'
  HOST: 'SERVER_HOST'
  PORT: 'SERVER_PORT'
  DATA_DIR: 'SERVER_DATA_DIR'
  SITE_DIR: 'SERVER_SITE_DIR'
  ENGINE: 'SERVER_ENGINE'
  SIGN_UPS: 'SERVER_SIGN_UPS'
  PLAN_LIMITS: 'SERVER_PLAN_LIMITS'
  SETUP_CODE: 'SERVER_SETUP_CODE'
  TRUSTED_PROXIES: 'SERVER_TRUSTED_PROXIES'
  PRIVATE_HOSTS: 'SERVER_PRIVATE_HOSTS'
  AUTH_SECRET: 'AUTH_SECRET'
}

export interface ServerEngineEnvNames {
  HOSTNAME: 'ENGINE_HOSTNAME'
  SECRET: 'ENGINE_SECRET'
  DATA_DIR: 'ENGINE_DATA_DIR'
  API_URL: 'ENGINE_API_URL'
  HTTP_HOST: 'ENGINE_HTTP_HOST'
  HTTP_PORT: 'ENGINE_HTTP_PORT'
}

export interface ServerSwitches {
  ON: 'on'
  OFF: 'off'
}

export interface ServerSendings {
  ENGINE: 'engine'
  PLATFORM: 'platform'
  OPENEMAIL: 'openemail'
  CLOUDFLARE: 'cloudflare'
  SES: 'ses'
  NONE: 'none'
}

export interface ServerLogLevels {
  INFO: 'info'
  WARN: 'warn'
  ERROR: 'error'
}

export interface ServerSettings {
  url: string
  host: string
  port: number
  dataDir: string
  siteDir: string | null
  engine: boolean
  signUps: string
  signUpsGiven: boolean
  planLimits: string
  setupCode: string | null
  trustedProxies: string[]
  privateHosts: boolean
  passed: DashboardEnv
  engineEnv: Record<string, string>
  smtp: SmtpSettings | null
}

export interface ServerEncodings {
  BROTLI: 'br'
  GZIP: 'gzip'
}

export interface ServerSiteFile {
  path: string
  size: number
  changedAt: number
  type: string
  tag: string
  packed: boolean
}

export interface ServerRange {
  address: string
  bits: number
}

export interface ServerSettingsResult {
  settings: ServerSettings | null
  problems: string[]
}

export interface ServerProblems {
  missing: (variable: string) => string
  notUrl: (variable: string, value: string) => string
  shortSecret: (variable: string, min: number) => string
  notWhole: (missing: string[], together: string[]) => string
  notRegion: (variable: string, value: string) => string
  notNumber: (variable: string, value: string, min: number, max: number) => string
  notChoice: (variable: string, value: string, members: string[]) => string
  notLimits: (variable: string, unread: string[], known: string[]) => string
  shownCodes: (variable: string, host: string) => string
  notCode: (variable: string, min: number) => string
  notProxies: (variable: string, unread: string[]) => string
}

export interface ServerInstance {
  env: DashboardEnv
  envWith: (extra: DashboardEnv, host: ServerHostFacts) => DashboardEnv
  migrations: string[]
  close: () => void
}

export interface ServerQueue {
  stop: () => Promise<void>
}

export interface ServerGivenKey {
  sending: ServerSending
  key: string
  name: keyof DashboardEnv
}

export interface ServerPlan {
  sending: ServerSending
  key: string
  tenancy: string
}

export interface ServerLive {
  env: DashboardEnv
  engine: EngineUnderneath | null
  queue: ServerQueue | null
  sending: ServerSending
  settled: Promise<void>
}

export interface ServerCommands {
  START: 'start'
  OWNER: 'owner'
  PASSWORD: 'password'
  TWO_FACTOR: 'two-factor'
  SETUP: 'setup'
  RELAY: 'relay'
  READ_DOCUMENT: 'read-document'
  HELP: 'help'
  VERSION: 'version'
}

export interface ServerCommandOutcome {
  done: boolean
  lines: string[]
}

export interface ServerLogEntry {
  level: ServerLogLevel
  event: string
  fields: Record<string, unknown>
}

export interface ServerLog {
  info: (event: string, fields: Record<string, unknown>) => void
  warn: (event: string, fields: Record<string, unknown>) => void
  error: (event: string, fields: Record<string, unknown>) => void
}

export interface EngineUnderneath {
  localUrl: string
  ownerKey: string | null
  publicPaths?: string[]
  stop: () => Promise<void>
}

export interface EngineModule {
  runEngine: (env: Record<string, string | undefined>) => Promise<EngineUnderneath>
}

export interface ServerParts {
  engine?: EngineModule | null
  log?: (entry: ServerLogEntry) => void
  smtpLimits?: SmtpLimits
  lookup?: ServerLookup
  stopGraceMs?: number
}

export interface RunningServer {
  url: string
  localUrl: string
  port: number
  sending: ServerSending
  migrations: string[]
  overruled: string[]
  setupCode: string | null
  smtp: SmtpRelay | null
  runSchedule: () => Promise<void>
  stop: () => Promise<void>
}

export interface MigrationRow {
  name: string
}

export interface FileNote {
  key: string
  contentType: string | null
}
