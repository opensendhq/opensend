import type { SelectOptionRowProps } from '#ui/types/interfaces/select'
import { Check } from '@phosphor-icons/react'

export function SelectOptionRow({ option, chosen }: SelectOptionRowProps) {
  return (
    <>
      <span className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate">{option.label}</span>
        {option.description ? (
          <span className="text-muted-foreground text-[11px] leading-snug">
            {option.description}
          </span>
        ) : null}
      </span>
      {option.hint ? (
        <span className="text-muted-foreground text-caption shrink-0">{option.hint}</span>
      ) : null}
      {chosen ? <Check data-chosen aria-hidden className="size-3.5 shrink-0" /> : null}
    </>
  )
}
