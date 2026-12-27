import { BLOG_COVER_HEIGHT, BLOG_COVER_WIDTH } from '@/constants/blog'
import {
  BLOG_COVER_IMAGE_CLASS,
  BLOG_COVER_LEAD_SIZES,
  BLOG_COVER_ROW_SIZES,
} from '@/constants/blog-covers'
import { blogCoverPath, blogCoverSources } from '@/lib/blog'
import type { BlogCoverProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCover({ post, lead = false, early = lead, className }: BlogCoverProps) {
  return (
    <img
      src={blogCoverPath(post)}
      srcSet={blogCoverSources(post)}
      sizes={lead ? BLOG_COVER_LEAD_SIZES : BLOG_COVER_ROW_SIZES}
      width={BLOG_COVER_WIDTH}
      height={BLOG_COVER_HEIGHT}
      alt=""
      loading={early ? 'eager' : 'lazy'}
      fetchPriority={early ? 'high' : undefined}
      decoding="async"
      className={cn(BLOG_COVER_IMAGE_CLASS, className)}
    />
  )
}
