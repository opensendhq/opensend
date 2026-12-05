import { KEYED_MESSAGES } from '#client/constants/keyed-messages'
import type { TrpcErrorData } from '@repo/ui/types/interfaces/lib'
import { TRPCClientError } from '@trpc/client'
import { APP_COPY_VALUES } from '@repo/api/constants/app-config'

export const errorCode = (error: unknown): string | undefined => {
  if (!(error instanceof TRPCClientError)) return undefined
  const data = error.data as TrpcErrorData | null | undefined
  return data?.code
}

export const errorData = (error: unknown): TrpcErrorData | undefined => {
  if (!(error instanceof TRPCClientError)) return undefined
  return (error.data as TrpcErrorData | null | undefined) ?? undefined
}

export const keyedText = (key: unknown, params?: unknown): string | undefined => {
  if (typeof key !== 'string' || !key) return undefined
  const message = KEYED_MESSAGES[key]
  if (typeof message !== 'function') return undefined
  const values =
    params && typeof params === 'object' ? (params as Record<string, string | number>) : undefined
  return (message as (input?: Record<string, string | number>) => string)({
    ...APP_COPY_VALUES,
    ...values,
  })
}

export const keyedMessage = (error: unknown): string | undefined => {
  const data = errorData(error)
  return data?.messageKey ? keyedText(data.messageKey, data.messageParams) : undefined
}
