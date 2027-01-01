import {
  SITE_TOOL_PANE_CLASS,
  SITE_TOOL_PANE_HEAD_CLASS,
  SITE_TOOL_PANE_TITLE_CLASS,
} from '@/constants/site-tools'
import type { SiteToolPaneProps } from '@/types/interfaces/site-tools'
import { cn } from '@repo/ui/lib/utils'

export function SiteToolPane({ title, actions, children, className }: SiteToolPaneProps) {
  return (
    <section className={cn(SITE_TOOL_PANE_CLASS, className)}>
      <div className={SITE_TOOL_PANE_HEAD_CLASS}>
        <h2 className={SITE_TOOL_PANE_TITLE_CLASS}>{title}</h2>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}
