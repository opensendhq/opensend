import { m } from '@repo/messages/paraglide/messages'
import type { BulkAction, BulkActionConfirm, BulkBarParts } from '#ui/types/interfaces/ui'

export const defaultCountLabel = (count: number) => m['common.mail.selected']({ count })

export const confirmCopyFor = (action: BulkAction, countText: string): BulkActionConfirm =>
  action.confirm ?? {
    title: action.label,
    description: m['app.bulkActionBar.cannotBeUndone']({ selection: countText }),
    actionLabel: action.label,
    confirmWord: undefined,
  }

export const sameConfirm = (one: BulkActionConfirm, other: BulkActionConfirm): boolean =>
  one.title === other.title &&
  one.description === other.description &&
  one.actionLabel === other.actionLabel &&
  one.confirmWord === other.confirmWord

export const barParts = (actions: readonly BulkAction[], inlineCount: number): BulkBarParts => {
  const visible = actions.filter((action) => !action.hidden)
  const inline = visible.filter((action, index) => index < inlineCount || action.open)
  return { visible, inline, overflow: visible.filter((action) => !inline.includes(action)) }
}

export const settle = async (work: () => void | Promise<void>) =>
  await Promise.resolve(work()).then(
    () => true,
    () => false,
  )
