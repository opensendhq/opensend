import { DocsNav } from '@/components/docs/docs-nav'
import { DocsSearchButton } from '@/components/docs/docs-search-button'
import type { DocsSidebarProps } from '@/types/interfaces/docs'
import { PixelField } from '@repo/ui/components/pixel-field'
import { PIXEL_EDGE_CELL, PIXEL_PATTERNS } from '@repo/ui/constants/pixel'
import { motion } from 'motion/react'

export function DocsSidebar({ tab, onSearch, onNavigate }: DocsSidebarProps) {
  return (
    <>
      <div className="shrink-0 px-3 pt-3 pb-1">
        <DocsSearchButton onSearch={onSearch} />
      </div>
      <motion.div layoutScroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-4 pb-10">
        <DocsNav tab={tab} onNavigate={onNavigate} />
      </motion.div>
      <div aria-hidden className="text-gray-a7 pointer-events-none h-20 shrink-0 select-none">
        <PixelField pattern={PIXEL_PATTERNS.RISE} cell={PIXEL_EDGE_CELL} />
      </div>
    </>
  )
}
