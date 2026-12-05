import { DOCS_PANE_CLASS, DOCS_TOC_LINK_CLASS } from '@/constants/docs'
import { useDocsSpy } from '@/hooks/use-docs-spy'
import { docsHashOf } from '@/lib/docs'
import type { DocsTocProps } from '@/types/interfaces/docs'
import { ListDashes } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function DocsToc({ anchors }: DocsTocProps) {
  const active = useDocsSpy(anchors.map((anchor) => anchor.id))

  return (
    <aside className={cn(DOCS_PANE_CLASS, 'hidden w-60 border-l px-6 pt-12 pb-10 xl:block')}>
      {anchors.length > 0 ? (
        <nav aria-label={m['docs.toc.title']()}>
          <p className="text-foreground flex items-center gap-2 text-[13px] font-medium">
            <ListDashes aria-hidden className="size-4" />
            {m['docs.toc.title']()}
          </p>
          <ul className="mt-3 border-l">
            {anchors.map((anchor) => (
              <li key={anchor.id}>
                <a
                  href={docsHashOf(anchor.id)}
                  aria-current={anchor.id === active ? 'location' : undefined}
                  className={DOCS_TOC_LINK_CLASS}
                >
                  {anchor.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </aside>
  )
}
