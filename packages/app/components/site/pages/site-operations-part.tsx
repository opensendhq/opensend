import { HOMEPAGE_FIGURE_TITLE_CLASS } from '@/constants/homepage'
import type { SiteOperationsPartProps } from '@/types/interfaces/site-operations'
import { cn } from '@repo/ui/lib/utils'

export function SiteOperationsPart({ lead, rest, className, children }: SiteOperationsPartProps) {
  return (
    <div className={cn('grid min-w-0 content-start gap-4', className)}>
      <h3 className={HOMEPAGE_FIGURE_TITLE_CLASS}>
        <span className="text-foreground">{lead}</span> {rest}
      </h3>
      {children}
    </div>
  )
}
