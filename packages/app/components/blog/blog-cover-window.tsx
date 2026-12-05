import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_BAR_CLASS,
  BLOG_COVER_TILE_MINI_CLASS,
  BLOG_COVER_WINDOW_DOTS,
  BLOG_COVER_WINDOW_MARKS,
  BLOG_COVER_WINDOW_ROWS,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverWindow({ cover }: BlogCoverSceneProps) {
  return (
    <BlogCoverPlate className="w-[740px] overflow-hidden">
      <div className="border-tone-edge flex items-center gap-[10px] border-b-[3px] px-7 py-5">
        {BLOG_COVER_WINDOW_DOTS.map((dot) => (
          <span key={dot.id} className={cn('size-[16px] rounded-[5px]', dot.className)} />
        ))}
        <span className="bg-gray-4 ml-5 h-[16px] w-[190px] rounded-[5px]" />
      </div>
      <div className="flex">
        <div className="border-tone-edge grid content-start gap-4 border-r-[3px] p-6">
          {BLOG_COVER_WINDOW_MARKS.map((slot, index) => {
            const Mark = cover.icons[index]

            return Mark ? (
              <BlogCoverTile
                key={slot}
                icon={Mark}
                quiet={index > 0}
                className={BLOG_COVER_TILE_MINI_CLASS}
              />
            ) : null
          })}
        </div>
        <div className="grid min-w-0 flex-1 content-start">
          {BLOG_COVER_WINDOW_ROWS.map((row) => (
            <div
              key={row.id}
              className="border-gray-4 flex items-center gap-5 border-b-2 px-7 py-[21px] last:border-b-0"
            >
              <span className={cn('size-[18px] shrink-0 rounded-[5px]', row.dot)} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-6', row.line)} />
              <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-4 ml-auto w-[86px]')} />
            </div>
          ))}
        </div>
      </div>
    </BlogCoverPlate>
  )
}
