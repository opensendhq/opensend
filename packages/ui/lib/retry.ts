import type { Query } from '@tanstack/react-query'
import type { RetryHandler } from '#ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import { toast } from '#ui/lib/toast'

const failed = (result: unknown): boolean => {
  if (Array.isArray(result)) return result.some(failed)
  return (
    typeof result === 'object' && result !== null && 'isError' in result && result.isError === true
  )
}

export const isFailedQuery = (query: Query) => query.state.status === 'error'

export const notifyRetryFailed = () =>
  toast.error(m['app.emptySlot.retryFailedTitle'](), {
    description: m['app.emptySlot.retryFailedDescription'](),
  })

export const runRetry = async (run: RetryHandler, notify = true) => {
  try {
    if (failed(await run()) && notify) notifyRetryFailed()
  } catch {
    if (notify) notifyRetryFailed()
  }
}
