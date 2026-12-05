import { BLOG_COVER_BAR_CLASS } from '@/constants/blog-covers'
import type { BlogCoverRowsProps } from '@/types/interfaces/blog'
import { cn } from '@repo/ui/lib/utils'

export function BlogCoverRows({ rows, className }: BlogCoverRowsProps) {
  return (
    <span className={cn('grid gap-[14px]', className)}>
      {rows.map((row) => (
        <span key={row.id} className={cn(BLOG_COVER_BAR_CLASS, row.className)} />
      ))}
    </span>
  )
}
