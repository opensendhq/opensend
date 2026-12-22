import {
  BLOG_COVER_BAR_CLASS,
  BLOG_COVER_SQUARE_CLASS,
  BLOG_COVER_SQUARE_EMPTY_CLASS,
  BLOG_COVER_TALLY_ROWS,
  BLOG_COVER_TALLY_WIDE,
  BLOG_COVER_TILE_SMALL_CLASS,
} from '@/constants/blog-covers'
import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverTally({ cover }: BlogCoverSceneProps) {
  const [Mark] = cover.icons
  const counts = cover.counts ?? []
  const widest = Math.max(cover.total ?? 0, ...counts)
  const squares = Math.min(widest, BLOG_COVER_TALLY_WIDE)

  return (
    <BlogCoverPlate className="grid gap-8 p-10">
      <div className="flex items-center gap-6">
        {Mark ? <BlogCoverTile icon={Mark} className={BLOG_COVER_TILE_SMALL_CLASS} /> : null}
        <span className="grid flex-1 gap-[14px]">
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-11 w-[260px]')} />
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-5 w-[170px]')} />
        </span>
      </div>
      <div className="grid gap-[14px]">
        {BLOG_COVER_TALLY_ROWS.map((row, index) => {
          const filled = Math.round(((counts[index] ?? 0) / widest) * squares)

          return (
            <span key={row} className="flex gap-[7px]">
              {Array.from({ length: cover.total ? squares : filled }).map((_, square) => (
                <span
                  key={`${row}-${square + 1}`}
                  className={cn(
                    BLOG_COVER_SQUARE_CLASS,
                    square >= filled
                      ? BLOG_COVER_SQUARE_EMPTY_CLASS
                      : index === 0
                        ? 'bg-tone'
                        : 'bg-gray-11',
                  )}
                />
              ))}
            </span>
          )
        })}
      </div>
    </BlogCoverPlate>
  )
}
