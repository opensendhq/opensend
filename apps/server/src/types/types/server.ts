import type { DashboardHost } from '@repo/api/types/interfaces/dashboard-host'
import type { handleDashboardRequest } from '@repo/api/workers/dashboard'
import type { BlockList } from 'node:net'
import type {
  ServerLogLevels,
  ServerSendings,
  ServerSwitches,
} from '#server/types/interfaces/server'

export type ServerSwitch = ServerSwitches[keyof ServerSwitches]

export type ServerSending = ServerSendings[keyof ServerSendings]

export type ServerHostFacts = Omit<
  DashboardHost,
  'setupCode' | 'platformUrl' | 'openEmailUrl' | 'cloudflareUrl' | 'amazonSesUrl' | 'smtp'
>

export type ServerIpFamily = NonNullable<Parameters<BlockList['check']>[1]>

export type ServerLogLevel = ServerLogLevels[keyof ServerLogLevels]

export type ServerEnv = Record<string, string | undefined>

export type ServerRequestContext = Parameters<typeof handleDashboardRequest>[2]

export type ServerSchedule = ReturnType<typeof setInterval>

export type ServerLookup = (host: string) => Promise<string[]>

export type ServerFetchInit = BunFetchRequestInit

export type ServerFetch = (url: string, init: ServerFetchInit) => Promise<Response>
