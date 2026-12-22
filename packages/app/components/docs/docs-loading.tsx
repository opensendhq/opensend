import { DOCS_ARTICLE_CLASS, DOCS_COLUMN_CLASS } from '@/constants/docs'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { cn } from '@repo/ui/lib/utils'

export function DocsLoading() {
  return (
    <div className={DOCS_ARTICLE_CLASS}>
      <div
        role="status"
        aria-label={m['docs.nav.loading']()}
        className={cn(DOCS_COLUMN_CLASS, 'grid min-h-[70vh] content-start gap-5')}
      >
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-6 w-full max-w-xl" />
        <Skeleton className="mt-10 h-7 w-56" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  )
}
