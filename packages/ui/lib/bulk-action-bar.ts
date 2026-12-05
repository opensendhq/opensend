import { m } from '@repo/messages/paraglide/messages'
import type { BulkAction, BulkActionConfirm } from '#ui/types/interfaces/ui'

export const defaultCountLabel = (count: number) => m['common.mail.selected']({ count })

export const confirmCopyFor = (action: BulkAction, countText: string): BulkActionConfirm =>
  action.confirm ?? {
    title: action.label,
    description: m['app.bulkActionBar.cannotBeUndone']({ selection: countText }),
    actionLabel: action.label,
    confirmWord: undefined,
  }

export const settle = async (work: () => void | Promise<void>) =>
  await Promise.resolve(work()).then(
    () => true,
    () => false,
  )
