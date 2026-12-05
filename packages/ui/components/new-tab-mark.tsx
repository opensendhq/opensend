import { cn } from '#ui/lib/utils'
import type { NewTabMarkProps } from '#ui/types/interfaces/ui'
import { ArrowUpRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function NewTabMark({ className }: NewTabMarkProps) {
  return (
    <>
      <ArrowUpRight aria-hidden className={cn('text-muted-foreground shrink-0', className)} />
      <span className="sr-only">{m['common.notes.newTab']()}</span>
    </>
  )
}
