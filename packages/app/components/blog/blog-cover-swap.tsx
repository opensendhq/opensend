import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverRows } from '@/components/blog/blog-cover-rows'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_ARROW_CLASS,
  BLOG_COVER_LEAD_ROWS,
  BLOG_COVER_QUIET_ROWS,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { ArrowRight } from '@phosphor-icons/react'

export function BlogCoverSwap({ cover }: BlogCoverSceneProps) {
  const [from, to] = cover.icons

  if (!from || !to) return null

  return (
    <div className="flex items-center gap-9">
      <BlogCoverPlate className="grid w-[300px] -rotate-3 gap-8 p-9">
        <BlogCoverTile icon={from} quiet />
        <BlogCoverRows rows={BLOG_COVER_QUIET_ROWS} />
      </BlogCoverPlate>
      <span className={BLOG_COVER_ARROW_CLASS}>
        <ArrowRight weight="bold" />
      </span>
      <BlogCoverPlate className="grid w-[340px] rotate-2 gap-8 p-10">
        <BlogCoverTile icon={to} />
        <BlogCoverRows rows={BLOG_COVER_LEAD_ROWS} />
      </BlogCoverPlate>
    </div>
  )
}
