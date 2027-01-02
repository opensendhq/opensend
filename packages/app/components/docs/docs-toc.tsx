import { DocsTocNav } from '@/components/docs/docs-toc-nav'
import { DOCS_PANE_CLASS } from '@/constants/docs'
import type { DocsTocProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { useScrollTrap } from '@repo/ui/hooks/use-scroll-trap'
import { cn } from '@repo/ui/lib/utils'

export function DocsToc({ anchors }: DocsTocProps) {
  const pane = useScrollTrap<HTMLElement>()

  return (
    <aside
      ref={pane}
      aria-label={m['docs.toc.title']()}
      className={cn(DOCS_PANE_CLASS, 'hidden w-60 border-l px-6 pt-12 pb-10 xl:block')}
    >
      {anchors.length > 0 ? <DocsTocNav anchors={anchors} /> : null}
    </aside>
  )
}
