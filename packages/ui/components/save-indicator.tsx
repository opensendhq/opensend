import {
  SAVE_INDICATOR_CLASS,
  SAVE_INDICATOR_ICON_CLASS,
  SAVE_INDICATOR_STATES,
} from '#ui/constants/save-indicator'
import { CloudCheck, CloudSlash } from '@phosphor-icons/react'
import { PixelLoader } from '#ui/components/pixel-loader'
import type { SaveIndicatorProps } from '#ui/types/interfaces/save-indicator'
import { Button } from '#ui/components/button'
import { TitledHint } from '#ui/components/titled-hint'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

export function SaveIndicator({ state, hint, onRetry, className }: SaveIndicatorProps) {
  const busy = state === SAVE_INDICATOR_STATES.SAVING
  const saved = state === SAVE_INDICATOR_STATES.SAVED
  const label = busy
    ? m['app.automationHeader.saving']()
    : saved
      ? m['app.automationHeader.saved']()
      : m['app.automationHeader.notSaved']()

  return (
    <div role="status" aria-live="polite" className={cn(SAVE_INDICATOR_CLASS, className)}>
      <TitledHint title={label} hint={hint}>
        <span tabIndex={0} className={SAVE_INDICATOR_ICON_CLASS}>
          {busy ? (
            <PixelLoader className="size-3.5" />
          ) : saved ? (
            <CloudCheck aria-hidden className="size-4" />
          ) : (
            <CloudSlash aria-hidden className="size-4 text-amber-600 dark:text-amber-500" />
          )}
          <span className="sr-only">{label}</span>
        </span>
      </TitledHint>
      {state === SAVE_INDICATOR_STATES.FAILED && onRetry && (
        <Button type="button" variant="outline" size="tiny" onClick={onRetry}>
          {m['app.emptySlot.tryAgain']()}
        </Button>
      )}
    </div>
  )
}
