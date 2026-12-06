import {
  CLI_ERROR_CODES,
  CLI_EXIT_CODES,
  CLI_EXITS,
  CLI_SERVER_FAULT_FROM,
  CLI_STATUS_EXITS,
} from '#cli/constants/cli'
import type { CliFailure } from '#cli/types/interfaces/cli'
import type { CliExit } from '#cli/types/types/cli'
import { OpenSendError } from '@open-send/sdk'
import {
  OPENSEND_ERROR_CODES,
  OPENSEND_REDIRECT_STATUSES,
} from '@open-send/sdk/constants/client'

export class CliError extends Error {
  readonly exit: CliExit

  constructor(message: string, exit: CliExit) {
    super(message)
    this.exit = exit
  }
}

export const usageError = (message: string): CliError => new CliError(message, CLI_EXITS.USAGE)

const isRedirect = (cause: OpenSendError): boolean =>
  cause.code === OPENSEND_ERROR_CODES.UNEXPECTED &&
  cause.status !== null &&
  OPENSEND_REDIRECT_STATUSES.includes(cause.status)

export const redirectedAt = (cause: unknown, line: string): unknown =>
  cause instanceof OpenSendError && isRedirect(cause)
    ? new CliError(line, CLI_EXITS.UNREACHABLE)
    : cause

const sdkExitOf = (cause: OpenSendError): CliExit => {
  if (cause.code === OPENSEND_ERROR_CODES.MISSING_KEY) return CLI_EXITS.AUTH
  if (cause.code === OPENSEND_ERROR_CODES.MISSING_PARAMETER) return CLI_EXITS.USAGE
  if (isRedirect(cause)) return CLI_EXITS.UNREACHABLE
  const byStatus = cause.status === null ? undefined : CLI_STATUS_EXITS[cause.status]
  if (byStatus !== undefined) return byStatus
  if (cause.code === OPENSEND_ERROR_CODES.NETWORK || cause.code === OPENSEND_ERROR_CODES.TIMEOUT) {
    return CLI_EXITS.UNREACHABLE
  }
  if (cause.status !== null && cause.status >= CLI_SERVER_FAULT_FROM) return CLI_EXITS.UNREACHABLE
  return CLI_EXITS.FAILED
}

export const exitOf = (cause: unknown): CliExit => {
  if (cause instanceof CliError) return cause.exit
  if (cause instanceof OpenSendError) return sdkExitOf(cause)
  return CLI_EXITS.FAILED
}

export const failureOf = (cause: unknown): CliFailure => {
  if (cause instanceof OpenSendError) {
    return {
      code: cause.code,
      message: cause.message,
      status: cause.status,
      requestId: cause.requestId,
    }
  }
  return {
    code:
      cause instanceof CliError
        ? (CLI_EXIT_CODES[cause.exit] ?? CLI_ERROR_CODES.UNEXPECTED)
        : CLI_ERROR_CODES.UNEXPECTED,
    message: cause instanceof Error ? cause.message : String(cause),
    status: null,
    requestId: null,
  }
}
