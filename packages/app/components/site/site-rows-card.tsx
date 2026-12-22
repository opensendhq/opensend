import { SiteMarkPair } from '@/components/site/site-mark-pair'
import type { SiteRowsCardProps } from '@/types/interfaces/site'
import { PropertyList } from '@repo/ui/components/property-list'
import { PROPERTY_LIST_VARIANTS } from '@repo/ui/constants/shell'
import { DOT_GROUND_CLASS, EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteRowsCard({ icon, brand, title, line, items, children }: SiteRowsCardProps) {
  return (
    <div className={cn(EDGE_SURFACE_CLASS, 'min-w-0 overflow-hidden')}>
      <div className={cn(DOT_GROUND_CLASS, 'flex items-center gap-2 border-b px-5 py-4')}>
        <SiteMarkPair icon={icon} brand={brand} />
        <div className="bg-card -my-1 grid min-w-0 gap-0.5 rounded-[3px] px-2 py-1">
          <p className="text-foreground text-[17px] leading-6 font-medium tracking-[-0.01em]">
            {title}
          </p>
          <p className="text-muted-foreground text-[13px] leading-5">{line}</p>
        </div>
      </div>
      <PropertyList variant={PROPERTY_LIST_VARIANTS.ROWS} items={items} />
      {children ? (
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-5 py-3.5 text-[13px] leading-5">
          {children}
        </div>
      ) : null}
    </div>
  )
}
