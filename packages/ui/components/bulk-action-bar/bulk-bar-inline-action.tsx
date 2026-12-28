import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '#ui/components/dropdown-menu'
import { BULK_ACTION_KINDS, BULK_BAR_MENU_SURFACE } from '#ui/constants/ui'
import type { BulkBarInlineActionProps } from '#ui/types/interfaces/ui'
import { BulkBarGlyphButton } from '#ui/components/bulk-action-bar/bulk-bar-glyph-button'
import { BulkBarOptions } from '#ui/components/bulk-action-bar/bulk-bar-options'

export function BulkBarInlineAction({ action, bar }: BulkBarInlineActionProps) {
  if (action.kind !== BULK_ACTION_KINDS.MENU) {
    return (
      <BulkBarGlyphButton
        action={action}
        isBusy={bar.isBusy}
        busyId={bar.busyId}
        onClick={() => bar.startAction(action)}
      />
    )
  }

  return (
    <DropdownMenu open={action.open} onOpenChange={action.onOpenChange}>
      <DropdownMenuTrigger asChild>
        <BulkBarGlyphButton action={action} isBusy={bar.isBusy} busyId={bar.busyId} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
        className={BULK_BAR_MENU_SURFACE}
        onCloseAutoFocus={action.onCloseAutoFocus}
      >
        <BulkBarOptions action={action} runAction={bar.runAction} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
