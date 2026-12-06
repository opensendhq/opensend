import type { ListItemContentProps } from '#ui/types/interfaces/ui'
import { ICON_LIFT_CLASS, NAVIGATION_MENU_ITEM_TITLE_CLASS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export function ListItemContent({
  icon: Icon,
  iconClassName,
  title,
  badge,
  children,
}: ListItemContentProps) {
  return (
    <>
      {Icon && (
        <span className="bg-card text-foreground group-hover/item:border-tone group-hover/item:bg-tone group-hover/item:text-tone-on group-focus-visible/item:border-tone group-focus-visible/item:bg-tone group-focus-visible/item:text-tone-on mt-px flex size-7 shrink-0 items-center justify-center rounded-[6px] border transition-hover">
          <Icon className={cn(iconClassName, ICON_LIFT_CLASS)} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={NAVIGATION_MENU_ITEM_TITLE_CLASS}>{title}</span>
          {badge && (
            <span className="text-muted-foreground inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]">
              {badge}
            </span>
          )}
        </span>
        <span className="text-muted-foreground block text-caption leading-snug">{children}</span>
      </span>
    </>
  )
}
