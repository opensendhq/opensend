import { SHELL_PAGE_CLASS, SHELL_TITLE_TAGS, SHELL_TOOLBAR_CLASS } from '#ui/constants/shell'
import { FigureContext } from '#ui/lib/figure-context'
import { ShellActionsContext } from '#ui/lib/shell-actions-context'
import { ShellCrumbsContext } from '#ui/lib/shell-crumbs-context'
import { ShellMenuSlotContext } from '#ui/lib/shell-menu-slot-context'
import { cn } from '#ui/lib/utils'
import type { ShellPageProps } from '#ui/types/interfaces/shell'
import { use, useState } from 'react'

export function ShellPage({
  title,
  description,
  eyebrow,
  actions,
  tabs,
  toolbar,
  contentLabel,
  children,
  className,
}: ShellPageProps) {
  const crumbs = use(ShellCrumbsContext)
  const extra = use(ShellActionsContext)
  const Title = use(FigureContext) ? SHELL_TITLE_TAGS.FIGURE : SHELL_TITLE_TAGS.PAGE
  const [menuSlot, setMenuSlot] = useState<HTMLElement | null>(null)

  return (
    <div className={cn(SHELL_PAGE_CLASS, className)}>
      {crumbs ? <div className="mb-3">{crumbs}</div> : null}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          {eyebrow && !crumbs ? (
            <p className="text-muted-foreground mb-2 text-xs font-medium">
              {eyebrow}
            </p>
          ) : null}
          <Title className="text-foreground min-w-0 text-[26px] font-medium leading-8 tracking-[-0.03em]">
            {title}
          </Title>
          {description ? (
            <p className="text-muted-foreground mt-1.5 max-w-2xl text-sm leading-6">{description}</p>
          ) : null}
        </div>
        {actions || extra ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <ShellMenuSlotContext value={menuSlot}>{actions}</ShellMenuSlotContext>
            {extra}
            <span ref={setMenuSlot} className="contents" />
          </div>
        ) : null}
      </div>
      {tabs ? <div className="mt-5">{tabs}</div> : null}
      {toolbar ? <div className={cn('mt-6', SHELL_TOOLBAR_CLASS)}>{toolbar}</div> : null}
      {contentLabel ? <h2 className="sr-only">{contentLabel}</h2> : null}
      <div className="mt-6">{children}</div>
    </div>
  )
}
