import { BULK_ACTION_KINDS, BULK_BAR_DESTRUCTIVE, BULK_BAR_GLYPH_BUTTON } from '#ui/constants/ui'
import type { BulkBarGlyphButtonProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { Kbd } from '#ui/components/kbd'
import { cn } from '#ui/lib/utils'

export function BulkBarGlyphButton({
  action,
  isBusy,
  busyId,
  onClick,
  ref,
  ...props
}: BulkBarGlyphButtonProps) {
  return (
    <Button
      {...props}
      ref={ref}
      type="button"
      variant="ghost"
      size="sm"
      aria-label={action.label}
      className={cn(
        BULK_BAR_GLYPH_BUTTON,
        action.kind === BULK_ACTION_KINDS.DESTRUCTIVE && BULK_BAR_DESTRUCTIVE,
      )}
      disabled={isBusy || action.disabled}
      isLoading={busyId === action.id}
      onClick={onClick}
    >
      <action.icon />
      <span className="hidden whitespace-nowrap sm:inline">{action.label}</span>
      {action.keys ? (
        <Kbd keys={action.keys} tone="frame" className="hidden sm:inline-flex" />
      ) : null}
    </Button>
  )
}
