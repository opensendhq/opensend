import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import type { AskHeaderProps } from '#ui/types/interfaces/ask'
import { ClockCounterClockwise, NotePencil, X } from '@phosphor-icons/react'

export function AskHeader({
  title,
  started,
  browsing,
  closeLabel,
  resetLabel,
  historyLabel,
  onReset,
  onBrowse,
  onClose,
}: AskHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 pl-4 pr-2">
      <h2 className="text-foreground min-w-0 truncate text-sm font-semibold">{title}</h2>
      <div className="flex shrink-0 items-center gap-0.5">
        {started && onReset && resetLabel ? (
          <Hint label={resetLabel}>
            <Button
              type="button"
              variant="quiet"
              size="iconCompact"
              aria-label={resetLabel}
              onClick={onReset}
            >
              <NotePencil />
            </Button>
          </Hint>
        ) : null}
        {onBrowse && historyLabel ? (
          <Hint label={historyLabel}>
            <Button
              type="button"
              variant="quiet"
              size="iconCompact"
              aria-label={historyLabel}
              aria-pressed={browsing}
              onClick={onBrowse}
              className="aria-pressed:bg-accent aria-pressed:text-foreground"
            >
              <ClockCounterClockwise />
            </Button>
          </Hint>
        ) : null}
        {onClose && closeLabel ? (
          <Hint label={closeLabel} keys="esc">
            <Button
              type="button"
              variant="quiet"
              size="iconCompact"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <X />
            </Button>
          </Hint>
        ) : null}
      </div>
    </header>
  )
}
