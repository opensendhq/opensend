import { BLOCKED_CONTROL_CLASS } from '#ui/constants/ui'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'
import type { SubmitButtonProps } from '#ui/types/interfaces/ui'

export function SubmitButton({
  blockedReason,
  hint,
  onBlocked,
  className,
  onClick,
  children,
  ...props
}: SubmitButtonProps) {
  const blocked = Boolean(blockedReason)

  return (
    <Hint label={blockedReason ?? hint}>
      <Button
        type="submit"
        {...props}
        aria-disabled={blocked || undefined}
        className={cn(blocked && BLOCKED_CONTROL_CLASS, className)}
        onClick={(event) => {
          if (blocked) {
            event.preventDefault()
            onBlocked?.()
            return
          }
          onClick?.(event)
        }}
      >
        {children}
      </Button>
    </Hint>
  )
}
