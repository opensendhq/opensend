import { Kbd } from '#ui/components/kbd'
import { KEY_HINT_MARK } from '#ui/constants/generals'
import { KBD_SEPARATORS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { KeyHintsProps } from '#ui/types/interfaces/key-hints'

export function KeyHints({ hints, className }: KeyHintsProps) {
  return (
    <div
      className={cn(
        'text-muted-foreground flex items-center gap-4 text-support leading-5',
        className,
      )}
      {...{ [KEY_HINT_MARK]: '' }}
    >
      {hints.map((hint) => (
        <span key={hint.id} className="flex items-center gap-1.5">
          <Kbd keys={hint.keys} separator={KBD_SEPARATORS.NONE} />
          {hint.label}
        </span>
      ))}
    </div>
  )
}
