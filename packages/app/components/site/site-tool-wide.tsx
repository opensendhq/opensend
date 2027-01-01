import { SITE_TOOL_PANE_HEAD_CLASS, SITE_TOOL_PANE_TITLE_CLASS } from '@/constants/site-tools'
import { SITE_TOOL_WIDE_CLASS, SITE_TOOL_WIDE_LINE_CLASS } from '@/constants/site-tool-wide'
import type { SiteToolWideProps } from '@/types/interfaces/site-tool-wide'
import { cn } from '@repo/ui/lib/utils'

export function SiteToolWide({ title, line, actions, children }: SiteToolWideProps) {
  return (
    <section className={SITE_TOOL_WIDE_CLASS}>
      <div className={cn('grid gap-1', actions && 'gap-3 sm:gap-1')}>
        <div className={SITE_TOOL_PANE_HEAD_CLASS}>
          <h2 className={SITE_TOOL_PANE_TITLE_CLASS}>{title}</h2>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
        {line ? <p className={SITE_TOOL_WIDE_LINE_CLASS}>{line}</p> : null}
      </div>
      {children}
    </section>
  )
}
