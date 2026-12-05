import { useScrubValueEditor } from '#ui/hooks/use-scrub-value-editor'
import type { ScrubValueEditorProps } from '#ui/types/interfaces/ui'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'

export function ScrubValueEditor({
  editing,
  problem,
  ariaLabel,
  className,
  setEditing,
  setProblem,
  setFocused,
  cancelledRef,
  rules,
  unit,
  min,
  onChange,
}: ScrubValueEditorProps) {
  const { onFocus, onInputChange, onBlur, onKeyDown } = useScrubValueEditor({
    editing,
    setEditing,
    setProblem,
    setFocused,
    cancelledRef,
    rules,
    unit,
    min,
    onChange,
  })

  return (
    <Hint label={problem}>
      <input
        autoFocus
        data-native-undo=""
        value={editing}
        aria-label={ariaLabel}
        aria-invalid={problem !== null || undefined}
        spellCheck={false}
        autoComplete="off"
        className={cn(
          'border-input bg-card focus-visible:ring-ring h-6 w-12 rounded border px-1 text-center text-[11px] tabular-nums outline-none focus-visible:ring-1',
          problem && 'border-destructive/70 focus-visible:ring-destructive/40',
          className,
        )}
        onFocus={onFocus}
        onChange={onInputChange}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />
    </Hint>
  )
}
