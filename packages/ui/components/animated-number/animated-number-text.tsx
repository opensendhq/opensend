import { useAnimatedNumber } from '#ui/hooks/use-animated-number'
import { cn } from '#ui/lib/utils'
import type { AnimatedNumberTextProps } from '#ui/types/interfaces/animated-number'

export function AnimatedNumberText({ text, spoken, className }: AnimatedNumberTextProps) {
  const place = useAnimatedNumber(text)

  return (
    <>
      <span
        ref={place}
        aria-hidden={spoken || undefined}
        className={cn('tabular-nums', className)}
      >
        {text}
      </span>
      {spoken ? (
        <span aria-live="polite" className="sr-only select-none">
          {text}
        </span>
      ) : null}
    </>
  )
}
