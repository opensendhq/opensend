import { DOCS_TOC_LINK_CLASS } from '@/constants/docs'
import { useDocsSpy } from '@/hooks/use-docs-spy'
import { docsHashOf } from '@/lib/docs'
import type { DocsTocProps } from '@/types/interfaces/docs'
import { ListDashes } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export function BlogToc({ anchors }: DocsTocProps) {
  const active = useDocsSpy(anchors.map((anchor) => anchor.id))

  if (anchors.length === 0) return null

  return (
    <aside className="hidden w-56 shrink-0 xl:block">
      <nav aria-label={m['docs.toc.title']()} className="sticky top-24">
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
    </aside>
  )
}
