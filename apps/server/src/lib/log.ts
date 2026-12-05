import { SERVER_LOG_LEVELS } from '#server/constants/server'
import type { ServerLog, ServerLogEntry } from '#server/types/interfaces/server'
import type { ServerLogLevel } from '#server/types/types/server'

export const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const consoleSink = ({ level, event, fields }: ServerLogEntry): void => {
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...fields })
  if (level === SERVER_LOG_LEVELS.ERROR) {
    console.error(line)
    return
  }
  console.log(line)
}

export const serverLog = (sink: (entry: ServerLogEntry) => void): ServerLog => {
  const write =
    (level: ServerLogLevel) =>
    (event: string, fields: Record<string, unknown>): void =>
      sink({ level, event, fields })
  return {
    info: write(SERVER_LOG_LEVELS.INFO),
    warn: write(SERVER_LOG_LEVELS.WARN),
    error: write(SERVER_LOG_LEVELS.ERROR),
  }
}
