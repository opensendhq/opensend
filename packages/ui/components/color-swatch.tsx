import type { ColorSwatchProps } from '#ui/types/interfaces/ui'
import { COLOR_SWATCH_CLASS } from '#ui/constants/ui'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'

export function ColorSwatch({
  color,
  selected,
  onSelect,
  label,
  disabled,
  className,
}: ColorSwatchProps) {
  return (
    <Hint label={label ?? color}>
      <button
        type="button"
        aria-label={label ?? color}
        aria-pressed={selected}
        disabled={disabled}
        className={cn(COLOR_SWATCH_CLASS, 'aria-pressed:ring-ring aria-pressed:ring-2', className)}
        style={{ backgroundColor: color }}
        onClick={onSelect}
      />
    </Hint>
  )
}
