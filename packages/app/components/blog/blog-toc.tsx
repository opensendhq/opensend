import { DocsTocNav } from '@/components/docs/docs-toc-nav'
import type { DocsTocProps } from '@/types/interfaces/docs'

export function BlogToc({ anchors }: DocsTocProps) {
  if (anchors.length === 0) return null

  return (
    <aside className="hidden w-56 shrink-0 xl:block">
      <DocsTocNav anchors={anchors} className="sticky top-24" />
    </aside>
  )
}
