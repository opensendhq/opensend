import { BULK_BAR_ANCHORS, BULK_BAR_POSITION, BULK_BAR_DEFAULT_INLINE_COUNT } from '#ui/constants/ui'
import type { BulkActionBarProps } from '#ui/types/interfaces/ui'
import { ConfirmDestructive } from '#ui/components/confirm-destructive'
import { useBulkActionBar } from '#ui/hooks/use-bulk-action-bar'
import { m } from '@repo/messages/paraglide/messages'
import { defaultCountLabel } from '#ui/lib/bulk-action-bar'
import { BulkActionToolbar } from '#ui/components/bulk-action-bar/bulk-action-toolbar'

export function BulkActionBar({
  count,
  actions,
  onClear,
  total,
  onSelectAll,
  extend,
  countLabel = defaultCountLabel,
  selectAllLabel = m['app.bulkActionBar.selectAll'](),
  clearLabel = m['app.bulkActionBar.clear'](),
  anchor = BULK_BAR_ANCHORS.PANEL,
  inlineCount = BULK_BAR_DEFAULT_INLINE_COUNT,
  className,
}: BulkActionBarProps) {
  const bar = useBulkActionBar({
    count,
    actions,
    onClear,
    total,
    onSelectAll,
    countLabel,
    inlineCount,
  })

  return (
    <>
      {bar.presence.present ? (
        <div className={BULK_BAR_POSITION[anchor]}>
          <BulkActionToolbar
            bar={bar}
            countLabel={countLabel}
            selectAllLabel={selectAllLabel}
            clearLabel={clearLabel}
            extend={extend}
            onSelectAll={onSelectAll}
            onClear={onClear}
            className={className}
          />
        </div>
      ) : null}

      {bar.shownCopy ? (
        <ConfirmDestructive
          open={Boolean(bar.confirming)}
          onOpenChange={() => bar.setConfirmingId(null)}
          title={bar.shownCopy.title}
          description={bar.shownCopy.description}
          actionLabel={bar.shownCopy.actionLabel}
          confirmWord={bar.shownCopy.confirmWord}
          busy={bar.isBusy}
          onConfirm={() => void bar.confirmNow()}
        />
      ) : null}
    </>
  )
}
