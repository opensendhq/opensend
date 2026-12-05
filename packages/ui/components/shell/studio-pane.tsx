import {
  STUDIO_PANE_BODY_CLASS,
  STUDIO_PANE_CLASS,
  STUDIO_PANE_HEAD_CLASS,
  STUDIO_PANE_TITLE_CLASS,
} from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { StudioPaneProps } from '#ui/types/interfaces/shell'

export function StudioPane({ title, actions, children, className, bodyClassName }: StudioPaneProps) {
  return (
    <div className={cn(STUDIO_PANE_CLASS, className)}>
      {title || actions ? (
        <div className={STUDIO_PANE_HEAD_CLASS}>
          {title ? <h2 className={STUDIO_PANE_TITLE_CLASS}>{title}</h2> : <span />}
          {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
        </div>
      ) : null}
      <div className={cn(STUDIO_PANE_BODY_CLASS, bodyClassName)}>{children}</div>
    </div>
  )
}
