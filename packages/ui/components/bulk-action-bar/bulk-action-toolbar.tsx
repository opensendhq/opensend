import { BULK_BAR_ACTION_STRIP, BULK_BAR_GLYPH_BUTTON, BULK_BAR_SHELL } from '#ui/constants/ui'
import type { BulkActionToolbarProps } from '#ui/types/interfaces/ui'
import { AnimatedNumber } from '#ui/components/animated-number'
import { EscapeCloseButton } from '#ui/components/escape-close-button'
import { Separator } from '#ui/components/separator'
import { Checkbox } from '#ui/components/checkbox'
import { Button } from '#ui/components/button'
import { Kbd } from '#ui/components/kbd'
import { Checks } from '@phosphor-icons/react'
import { cn } from '#ui/lib/utils'
import { BulkBarInlineAction } from '#ui/components/bulk-action-bar/bulk-bar-inline-action'
import { BulkBarOverflowMenu } from '#ui/components/bulk-action-bar/bulk-bar-overflow-menu'

export function BulkActionToolbar({
  bar,
  countLabel,
  selectAllLabel,
  clearLabel,
  extend,
  onSelectAll,
  onClear,
  className,
}: BulkActionToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={countLabel(bar.lastCount)}
      data-state={bar.presence.state}
      className={cn(BULK_BAR_SHELL, className)}
    >
      {onSelectAll ? (
        <Checkbox
          checked={bar.everythingPicked ? true : 'indeterminate'}
          onCheckedChange={bar.toggleAll}
          disabled={bar.isBusy}
          aria-label={bar.everythingPicked ? clearLabel : selectAllLabel}
          className="ml-1.5 shrink-0"
        />
      ) : null}

      <span className="text-foreground shrink-0 whitespace-nowrap pl-2 pr-1 text-support font-medium leading-none tabular-nums">
        <AnimatedNumber value={countLabel(bar.lastCount)} />
      </span>

      {extend && bar.everythingPicked ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={extend.label}
          className={BULK_BAR_GLYPH_BUTTON}
          disabled={bar.isBusy}
          isLoading={extend.busy}
          onClick={extend.onExtend}
        >
          <Checks />
          <span className="hidden whitespace-nowrap sm:inline">{extend.label}</span>
          {extend.keys ? (
            <Kbd keys={extend.keys} tone="frame" className="hidden sm:inline-flex" />
          ) : null}
        </Button>
      ) : null}

      {bar.visible.length > 0 ? (
        <Separator orientation="vertical" className="mx-1 h-5 shrink-0" />
      ) : null}

      {bar.inline.length > 0 ? (
        <div className={BULK_BAR_ACTION_STRIP}>
          {bar.inline.map((action) => (
            <BulkBarInlineAction key={action.id} action={action} bar={bar} />
          ))}
        </div>
      ) : null}

      {bar.overflow.length > 0 ? <BulkBarOverflowMenu bar={bar} /> : null}

      <Separator orientation="vertical" className="mx-1 h-5 shrink-0" />

      <EscapeCloseButton
        label={clearLabel}
        className="shrink-0"
        onClick={onClear}
        disabled={bar.isBusy}
      />
    </div>
  )
}
