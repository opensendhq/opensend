import { FloatingBarSlot } from '#ui/components/floating-bar-slot'
import type { SelectionBulkBarProps } from '#ui/types/interfaces/ui'
import { BulkActionBar } from '#ui/components/bulk-action-bar'
import { BULK_BAR_ANCHORS } from '#ui/constants/ui'
import { createPortal } from 'react-dom'
import { useContext } from 'react'

export function SelectionBulkBar({ selection, actions, countLabel }: SelectionBulkBarProps) {
  const slot = useContext(FloatingBarSlot)

  const bar = (
    <BulkActionBar
      count={selection.count}
      total={selection.total}
      actions={actions}
      onClear={selection.clear}
      onSelectAll={selection.selectAll}
      countLabel={countLabel}
      anchor={slot ? BULK_BAR_ANCHORS.PANEL : BULK_BAR_ANCHORS.VIEWPORT}
    />
  )

  return (
    <>
      {selection.count > 0 && !slot && <div aria-hidden className="h-14 shrink-0" />}
      {slot ? createPortal(bar, slot) : bar}
    </>
  )
}
