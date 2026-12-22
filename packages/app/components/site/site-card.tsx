import { SiteCardHead } from '@/components/site/site-card-head'
import type { SiteCardProps } from '@/types/interfaces/site'
import { EDGE_SURFACE_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteCard({ icon, title, children }: SiteCardProps) {
  return (
    <div className={cn(EDGE_SURFACE_CLASS, 'min-w-0 overflow-hidden')}>
      <SiteCardHead icon={icon}>{title}</SiteCardHead>
      <div className="min-w-0 p-5 sm:p-6">{children}</div>
    </div>
  )
}
