import { docsHashOf } from '@/lib/docs-blocks'
import type { DocsTocProps } from '@/types/interfaces/docs'
import { CaretDown, ListDashes } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function DocsTocInline({ anchors }: DocsTocProps) {
  const [open, setOpen] = useState(false)

  if (anchors.length === 0) return null

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="bg-card mt-8 overflow-hidden rounded-xl border xl:hidden"
    >
      <CollapsibleTrigger asChild>
        <button
          type="button"
          className="text-foreground hover:bg-muted focus-visible:ring-ring flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left text-[13px] font-medium outline-none transition-hover focus-visible:ring-2 focus-visible:ring-inset"
        >
          <ListDashes aria-hidden className="size-4 shrink-0" />
          <span className="min-w-0 flex-1">{m['docs.toc.title']()}</span>
          <CaretDown
            aria-hidden
            className={cn('size-3.5 shrink-0 transition-transform duration-150', open && 'rotate-180')}
          />
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="border-t px-4 py-2.5">
          {anchors.map((anchor) => (
            <li key={anchor.id}>
              <a
                href={docsHashOf(anchor.id)}
                onClick={() => setOpen(false)}
                className="text-muted-foreground hover:text-foreground block py-1 text-[13px] leading-5 no-underline transition-hover"
              >
                {anchor.label}
              </a>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
