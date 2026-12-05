import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_BAR_CLASS,
  BLOG_COVER_CODE_LINES,
  BLOG_COVER_TILE_SMALL_CLASS,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverCode({ cover }: BlogCoverSceneProps) {
  const [Mark] = cover.icons

  return (
    <BlogCoverPlate className="w-[680px] overflow-hidden">
      <div className="border-tone-edge flex items-center gap-6 border-b-[3px] px-9 py-6">
        {Mark ? <BlogCoverTile icon={Mark} className={BLOG_COVER_TILE_SMALL_CLASS} /> : null}
        <span className="grid flex-1 gap-[14px]">
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-11 w-[260px]')} />
          <span className={cn(BLOG_COVER_BAR_CLASS, 'bg-gray-5 w-[170px]')} />
        </span>
      </div>
      <div className="grid gap-[22px] px-9 py-9">
        {BLOG_COVER_CODE_LINES.map((line) => (
          <span key={line.id} className={cn('flex gap-[14px]', line.className)}>
            {line.tokens.map((token) => (
              <span key={token.id} className={cn(BLOG_COVER_BAR_CLASS, token.className)} />
            ))}
          </span>
        ))}
      </div>
    </BlogCoverPlate>
  )
}
