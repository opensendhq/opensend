import { SITE_TOOL_PANES_CLASS } from '@/constants/site-tools'
import type { SiteToolPanesProps } from '@/types/interfaces/site-tools'
import { cn } from '@repo/ui/lib/utils'

export function SiteToolPanes({ children, className }: SiteToolPanesProps) {
  return <div className={cn(SITE_TOOL_PANES_CLASS, className)}>{children}</div>
}
