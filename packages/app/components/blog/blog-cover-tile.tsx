import { BLOG_COVER_BRANDS } from '@/constants/blog-cover-brands'
import {
  BLOG_COVER_TILE_CLASS,
  BLOG_COVER_TILE_LOUD_CLASS,
  BLOG_COVER_TILE_QUIET_CLASS,
} from '@/constants/blog-covers'
import type { BlogCoverTileProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverTile({ icon: Icon, quiet = false, className }: BlogCoverTileProps) {
  const plain = quiet || BLOG_COVER_BRANDS.includes(Icon)

  return (
    <span
      className={cn(
        BLOG_COVER_TILE_CLASS,
        plain ? BLOG_COVER_TILE_QUIET_CLASS : BLOG_COVER_TILE_LOUD_CLASS,
        className,
      )}
    >
      <Icon weight="bold" />
    </span>
  )
}
