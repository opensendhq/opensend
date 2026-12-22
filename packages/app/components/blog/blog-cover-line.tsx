import {
  BLOG_COVER_BAR_CLASS,
  BLOG_COVER_LINE_CLASS,
  BLOG_COVER_LINE_PICK,
  BLOG_COVER_LINE_PICK_CLASS,
  BLOG_COVER_TILE_SMALL_CLASS,
} from '@/constants/blog-covers'
import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverLine({ cover }: BlogCoverSceneProps) {
  const [Mark] = cover.icons

  return (
    <BlogCoverPlate className="overflow-hidden">
      <div className="border-tone-edge flex items-center gap-6 border-b-[3px] px-10 py-6">
        {Mark ? <BlogCoverTile icon={Mark} className={BLOG_COVER_TILE_SMALL_CLASS} /> : null}
        <span className="grid flex-1 gap-[14px]">
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-11 w-[230px]')} />
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-5 w-[340px]')} />
        </span>
      </div>
      <p className={cn(BLOG_COVER_LINE_CLASS, 'px-10 py-[58px]')}>
        {cover.words.map((word, index) => {
          const text = word()

          return (
            <span
              key={text}
              className={index === BLOG_COVER_LINE_PICK ? BLOG_COVER_LINE_PICK_CLASS : undefined}
            >
              {text}
            </span>
          )
        })}
      </p>
    </BlogCoverPlate>
  )
}
