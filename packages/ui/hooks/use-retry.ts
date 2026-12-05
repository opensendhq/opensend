import type { RetryHandler } from '#ui/types/types/ui'
import { isFailedQuery, runRetry } from '#ui/lib/retry'
import { useIsFetching } from '@tanstack/react-query'
import { useState } from 'react'

export const useRetry = (run?: RetryHandler, notify = true) => {
  const [busy, setBusy] = useState(false)
  const [pressed, setPressed] = useState(false)
  const refetchingFailed = useIsFetching({ predicate: isFailedQuery }) > 0
  if (pressed && !busy && !refetchingFailed) setPressed(false)

  const retry = async () => {
    if (!run || busy) return
    setBusy(true)
    setPressed(true)
    await runRetry(run, notify)
    setBusy(false)
  }

  return { busy: busy || (pressed && refetchingFailed), retry }
}
