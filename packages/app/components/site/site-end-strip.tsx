import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_INSET_CLASS } from '@/constants/homepage'
import type { SiteEndStripProps } from '@/types/interfaces/site'
import { cn } from '@repo/ui/lib/utils'

export function SiteEndStrip({ line, children }: SiteEndStripProps) {
  return (
    <HomepageSection>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'bg-background text-muted-foreground flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-6 text-[14px] leading-6',
        )}
      >
        <p className="min-w-0 max-w-[64ch]">{line}</p>
        <span className="flex flex-wrap gap-x-6 gap-y-2">{children}</span>
      </div>
    </HomepageSection>
  )
}
