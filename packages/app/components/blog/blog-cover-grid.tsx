import { BlogCoverPlate } from '@/components/blog/blog-cover-plate'
import { BlogCoverTile } from '@/components/blog/blog-cover-tile'
import {
  BLOG_COVER_GHOST_CLASS,
  BLOG_COVER_GRID_CELLS,
  BLOG_COVER_GRID_PICK,
} from '@/constants/blog-covers'
import type { BlogCoverSceneProps } from '@/types/interfaces/blog'

export function BlogCoverGrid({ cover }: BlogCoverSceneProps) {
  const [pick, ...others] = cover.icons

  if (!pick || others.length === 0) return null

  const picked = BLOG_COVER_GRID_CELLS.indexOf(BLOG_COVER_GRID_PICK)

  return (
    <div className="grid grid-cols-4 gap-6">
      {BLOG_COVER_GRID_CELLS.map((cell, index) => {
        const Mark = others[(index > picked ? index - 1 : index) % others.length]

        if (cell === BLOG_COVER_GRID_PICK) {
          return (
            <BlogCoverPlate key={cell} className="grid size-[150px] -translate-y-2 rotate-3 place-items-center">
              <BlogCoverTile icon={pick} />
            </BlogCoverPlate>
          )
        }

        return Mark ? (
          <span key={cell} className={BLOG_COVER_GHOST_CLASS}>
            <Mark weight="bold" />
          </span>
        ) : null
      })}
    </div>
  )
}
