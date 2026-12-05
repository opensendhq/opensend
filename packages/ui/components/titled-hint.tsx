import type { TitledHintProps } from '#ui/types/interfaces/ui'
import { Hint } from '#ui/components/hint'

export function TitledHint({ title, hint, children }: TitledHintProps) {
  return (
    <Hint
      label={
        <span className="flex flex-col gap-0.5">
          <span className="font-medium">{title}</span>
          <span>{hint}</span>
        </span>
      }
    >
      {children}
    </Hint>
  )
}
