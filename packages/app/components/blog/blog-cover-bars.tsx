import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_BAR_CLASS,
  BLOG_COVER_BAR_STEPS,
  BLOG_COVER_TILE_SMALL_CLASS,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverBars({ cover }: BlogCoverSceneProps) {
  const [Mark] = cover.icons

  return (
    <BlogCoverPlate className="grid w-[620px] gap-7 p-10">
      <div className="flex items-center gap-6">
        {Mark ? <BlogCoverTile icon={Mark} className={BLOG_COVER_TILE_SMALL_CLASS} /> : null}
        <span className="grid flex-1 gap-[14px]">
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-11 w-[220px]')} />
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-5 w-[140px]')} />
        </span>
      </div>
      <div className="border-gray-11 flex h-[214px] items-end gap-7 border-b-[3px] px-2">
        {BLOG_COVER_BAR_STEPS.map((step) => (
          <span key={step.id} className={cn('flex-1 rounded-t-[10px]', step.className)} />
        ))}
      </div>
    </BlogCoverPlate>
  )
}
