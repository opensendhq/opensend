import { BLOCKED_CONTROL_CLASS, REDO_KEYS, UNDO_KEYS } from '#ui/constants/ui'
import { ArrowUUpLeft, ArrowUUpRight } from '@phosphor-icons/react'
import type { UndoRedoButtonsProps } from '#ui/types/interfaces/ui'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

export function UndoRedoButtons({
  canUndo,
  canRedo,
  undoStep,
  redoStep,
  onUndo,
  onRedo,
  className,
}: UndoRedoButtonsProps) {
  return (
    <div className={cn('flex items-center', className)}>
      <Hint
        label={
          canUndo ? (
            <span className="flex flex-col">
              <span>{m['common.history.undo']()}</span>
              {undoStep && <span className="opacity-70">{undoStep}</span>}
            </span>
          ) : (
            m['common.history.nothingToUndo']()
          )
        }
        keys={UNDO_KEYS}
      >
        <Button
          type="button"
          size="iconSmall"
          variant="ghost"
          aria-label={
            undoStep ? `${m['common.history.undo']()}: ${undoStep}` : m['common.history.undo']()
          }
          aria-disabled={!canUndo || undefined}
          className={cn(!canUndo && BLOCKED_CONTROL_CLASS)}
          onClick={() => {
            if (canUndo) onUndo()
          }}
        >
          <ArrowUUpLeft className="size-4" />
        </Button>
      </Hint>
      <Hint
        label={
          canRedo ? (
            <span className="flex flex-col">
              <span>{m['common.history.redo']()}</span>
              {redoStep && <span className="opacity-70">{redoStep}</span>}
            </span>
          ) : (
            m['common.history.nothingToRedo']()
          )
        }
        keys={REDO_KEYS}
      >
        <Button
          type="button"
          size="iconSmall"
          variant="ghost"
          aria-label={
            redoStep ? `${m['common.history.redo']()}: ${redoStep}` : m['common.history.redo']()
          }
          aria-disabled={!canRedo || undefined}
          className={cn(!canRedo && BLOCKED_CONTROL_CLASS)}
          onClick={() => {
            if (canRedo) onRedo()
          }}
        >
          <ArrowUUpRight className="size-4" />
        </Button>
      </Hint>
    </div>
  )
}
