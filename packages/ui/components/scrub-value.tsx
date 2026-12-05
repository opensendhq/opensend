import { ScrubValueEditor } from '#ui/components/scrub-value/scrub-value-editor'
import type { ScrubValueProps } from '#ui/types/interfaces/ui'
import { useScrubValue } from '#ui/hooks/use-scrub-value'
import { SCRUB_VALUE_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export function ScrubValue({
  value,
  onChange,
  keywords,
  min,
  'aria-label': ariaLabel,
  className,
}: ScrubValueProps) {
  const {
    editing,
    setEditing,
    problem,
    setProblem,
    setFocused,
    cancelledRef,
    unit,
    rules,
    nudge,
    edit,
    scrub,
    display,
  } = useScrubValue({ value, onChange, keywords, min })

  if (editing !== null) {
    return (
      <ScrubValueEditor
        editing={editing}
        problem={problem}
        ariaLabel={ariaLabel}
        className={className}
        setEditing={setEditing}
        setProblem={setProblem}
        setFocused={setFocused}
        cancelledRef={cancelledRef}
        rules={rules}
        unit={unit}
        min={min}
        onChange={onChange}
      />
    )
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={cn(SCRUB_VALUE_CLASS, value === undefined && 'text-muted-foreground/70', className)}
      {...scrub}
      onClick={(event) => {
        if (event.detail === 0) edit()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
          event.preventDefault()
          nudge(event.key === 'ArrowUp' ? 1 : -1, event)
        } else if (event.key === 'Backspace' || event.key === 'Delete') {
          event.preventDefault()
          onChange(undefined)
        }
      }}
    >
      {display}
    </button>
  )
}
