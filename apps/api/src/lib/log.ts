import {
  LOG_ADDRESS_HIDDEN,
  LOG_ADDRESS_SIGN,
  LOG_CAUSES_MAX,
  LOG_LINE_BREAK,
  LOG_MESSAGE_MAX,
  LOG_MESSAGE_READ,
  LOG_QUOTING_ERRORS,
  LOG_TRACE_MAX,
  LOG_TRACE_START,
  LOG_WORD_GAPS,
} from '#api/constants/log'
import type { Log, LoggedError } from '#api/types/interfaces/generals'

const messageOf = ({ name, message }: Error): string | null =>
  LOG_QUOTING_ERRORS.test(name)
    ? null
    : message
        .slice(0, LOG_MESSAGE_READ)
        .split(LOG_WORD_GAPS)
        .map((word) => (word.includes(LOG_ADDRESS_SIGN) ? LOG_ADDRESS_HIDDEN : word))
        .join('')
        .slice(0, LOG_MESSAGE_MAX)

const traceOf = ({ message, stack = '' }: Error): string[] => {
  const start = stack.indexOf(message)
  if (start < 0) return []
  return stack
    .slice(start + message.length)
    .split(LOG_LINE_BREAK)
    .map((line) => line.trim())
    .filter((line) => line.startsWith(LOG_TRACE_START))
    .slice(0, LOG_TRACE_MAX)
}

const loggedError = (error: Error, causes: number): LoggedError => ({
  name: error.name,
  message: messageOf(error),
  trace: traceOf(error),
  cause: causes > 0 && error.cause instanceof Error ? loggedError(error.cause, causes - 1) : null,
})

const logged = (detail: Record<string, unknown> = {}): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(detail).map(([key, value]) => [
      key,
      value instanceof Error ? loggedError(value, LOG_CAUSES_MAX) : value,
    ]),
  )

export const createLog = (scope: string): Log => {
  const tag = `[${scope}]`
  return {
    warn: (event, detail) => console.warn(tag, event, logged(detail)),
    error: (event, detail) => console.error(tag, event, logged(detail)),
  }
}
