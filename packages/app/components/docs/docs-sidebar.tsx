import { DocsNav } from '@/components/docs/docs-nav'
import { DocsSearchButton } from '@/components/docs/docs-search-button'
import type { DocsSidebarProps } from '@/types/interfaces/docs'
import { ScrollFade } from '@repo/ui/components/scroll-fade'

export function DocsSidebar({ tab, onSearch, onNavigate }: DocsSidebarProps) {
  return (
    <>
      <div className="shrink-0 px-3 pt-3 pb-1">
        <DocsSearchButton onSearch={onSearch} />
      </div>
      <ScrollFade className="flex-1 px-3 pt-4 pb-10">
        <DocsNav tab={tab} onNavigate={onNavigate} />
      </ScrollFade>
    </>
  )
}
