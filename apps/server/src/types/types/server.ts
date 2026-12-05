import type { handleDashboardRequest } from '@repo/api/workers/dashboard'
import type {
  ServerLogLevels,
  ServerSendings,
  ServerSwitches,
} from '#server/types/interfaces/server'

export type ServerSwitch = ServerSwitches[keyof ServerSwitches]

export type ServerSending = ServerSendings[keyof ServerSendings]

export type ServerLogLevel = ServerLogLevels[keyof ServerLogLevels]

export type ServerEnv = Record<string, string | undefined>

export type ServerRequestContext = Parameters<typeof handleDashboardRequest>[2]

export type ServerSchedule = ReturnType<typeof setInterval>
