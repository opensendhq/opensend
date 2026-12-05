import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverRows } from '@/components/blog/blog-cover-rows'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { BLOG_COVER_LANES, BLOG_COVER_TILE_SMALL_CLASS } from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverLanes({ cover }: BlogCoverSceneProps) {
  return (
    <div className="flex items-stretch gap-9">
      {BLOG_COVER_LANES.map((lane, index) => {
        const Mark = cover.icons[index]
        const word = cover.words[index]

        if (!Mark || !word) return null

        return (
          <BlogCoverPlate
            key={lane.id}
            className={cn('grid w-[390px] content-start gap-8 p-9', lane.className)}
          >
            <BlogCoverTile icon={Mark} quiet={index === 0} className={BLOG_COVER_TILE_SMALL_CLASS} />
            <span className="text-[38px] font-semibold leading-none tracking-[-0.035em]">
              {word()}
            </span>
            <BlogCoverRows rows={lane.rows} />
          </BlogCoverPlate>
        )
      })}
    </div>
  )
}
