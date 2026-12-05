import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_STACK_STEPS,
  BLOG_COVER_TILE_SMALL_CLASS,
  BLOG_COVER_WORD_CLASS,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverStack({ cover }: BlogCoverSceneProps) {
  return (
    <div className="grid w-[600px]">
      {BLOG_COVER_STACK_STEPS.map((step, index) => {
        const Mark = cover.icons[index]
        const word = cover.words[index]

        if (!Mark || !word) return null

        return (
          <BlogCoverPlate
            key={step.id}
            className={cn('flex items-center gap-7 px-8 py-6', step.className)}
          >
            <BlogCoverTile icon={Mark} quiet={index > 0} className={BLOG_COVER_TILE_SMALL_CLASS} />
            <span className={BLOG_COVER_WORD_CLASS}>{word()}</span>
          </BlogCoverPlate>
        )
      })}
    </div>
  )
}
