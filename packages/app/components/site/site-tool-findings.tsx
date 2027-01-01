import {
  SITE_TOOL_FINDING_CLASS,
  SITE_TOOL_FINDING_CLASSES,
  SITE_TOOL_FINDING_ICONS,
} from '@/constants/site-tools'
import type { SiteToolFindingsProps } from '@/types/interfaces/site-tools'
import { cn } from '@repo/ui/lib/utils'

export function SiteToolFindings({ items, className }: SiteToolFindingsProps) {
  return (
    <ul className={cn('divide-y', className)}>
      {items.map(({ id, kind, title, line, action }) => {
        const Mark = SITE_TOOL_FINDING_ICONS[kind]

        return (
          <li key={id} className={SITE_TOOL_FINDING_CLASS}>
            <Mark
              weight="fill"
              className={cn('mt-0.5 size-4 shrink-0', SITE_TOOL_FINDING_CLASSES[kind])}
            />
            <p className="text-foreground min-w-0 text-sm font-medium leading-5">{title}</p>
            {line ? (
              <div className="text-muted-foreground col-start-2 min-w-0 break-words text-[13px] leading-5">
                {line}
              </div>
            ) : null}
            {action ? <div className="col-start-2 mt-1.5">{action}</div> : null}
          </li>
        )
      })}
    </ul>
  )
}
