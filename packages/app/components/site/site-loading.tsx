import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { Skeleton } from '@repo/ui/components/skeleton'
import { cn } from '@repo/ui/lib/utils'

export function SiteLoading() {
  return (
    <HomepageSection>
      <div
        role="status"
        aria-label={m['site.kit.loadingPage']()}
        className={cn(HOMEPAGE_INSET_CLASS, 'grid min-h-[70vh] content-start gap-6 py-16 lg:py-24')}
      >
        <Skeleton className="h-9 w-32" />
        <Skeleton className="h-16 w-full max-w-xl" />
        <Skeleton className="h-6 w-full max-w-lg" />
        <Skeleton className="h-11 w-40" />
      </div>
    </HomepageSection>
  )
}
