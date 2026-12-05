import type { EmptySlotAction, RetryHandler } from '#ui/types/types/ui'
import { ArrowClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const retryAction = (run: RetryHandler): EmptySlotAction => ({
  label: m['app.emptySlot.tryAgain'](),
  onClick: () => run(),
  icon: ArrowClockwise,
  retry: true,
})
