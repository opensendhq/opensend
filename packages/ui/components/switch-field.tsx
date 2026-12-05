import type { SwitchFieldProps } from '#ui/types/interfaces/ui'
import { Switch } from '#ui/components/switch'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function SwitchField({
  label,
  hint,
  checked,
  onCheckedChange,
  disabled,
  className,
}: SwitchFieldProps) {
  const id = useId()
  const hintId = useId()

  return (
    <div className={cn('flex items-start justify-between gap-3', className)}>
      <label htmlFor={id} className="min-w-0 flex-1">
        <span className="text-foreground block text-support font-medium">{label}</span>
        {hint && (
          <span id={hintId} className="text-muted-foreground mt-0.5 block text-xs">
            {hint}
          </span>
        )}
      </label>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-describedby={hint ? hintId : undefined}
      />
    </div>
  )
}
