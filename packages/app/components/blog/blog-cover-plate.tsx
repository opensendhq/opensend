import { BLOG_COVER_PLATE_CLASS } from '@/constants/blog-covers'
import type { BlogCoverPlateProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverPlate({ className, children }: BlogCoverPlateProps) {
  return <div className={cn(BLOG_COVER_PLATE_CLASS, className)}>{children}</div>
}
