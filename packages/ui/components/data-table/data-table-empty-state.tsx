import { EMPTY_SLOT_SIZES, SLOT_CLASS, TONE_VALUES } from '#ui/constants/ui'
import type { DataTableEmptyStateProps } from '#ui/types/interfaces/ui'
import { EmptySlot } from '#ui/components/empty-slot'
import { retryAction } from '#ui/lib/empty-slot'
import { m } from '@repo/messages/paraglide/messages'

export function DataTableEmptyState<T>({ table, failed }: DataTableEmptyStateProps<T>) {
  const { error, empty, onRetry } = table
  const narrowed = empty.tone === TONE_VALUES.SEARCH

  return failed ? (
    <EmptySlot
      tone={error?.tone ?? TONE_VALUES.ERROR}
      icon={error?.icon}
      title={error?.title ?? m['app.dataTableEmptyState.couldNotLoad']()}
      description={error?.description ?? m['app.dataTableEmptyState.requestFailed']()}
      action={error?.action ?? (onRetry ? retryAction(onRetry) : undefined)}
      className={SLOT_CLASS}
    />
  ) : (
    <EmptySlot
      tone={empty.tone}
      icon={empty.icon}
      title={empty.title}
      description={empty.description}
      action={narrowed ? undefined : empty.action}
      size={narrowed ? EMPTY_SLOT_SIZES.COMPACT : EMPTY_SLOT_SIZES.DEFAULT}
      className={narrowed ? undefined : SLOT_CLASS}
    >
      {empty.content}
    </EmptySlot>
  )
}
