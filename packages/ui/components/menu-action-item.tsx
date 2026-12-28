import type { MenuActionItemProps } from '#ui/types/interfaces/ui'
import { DropdownMenuItem, DropdownMenuShortcut } from '#ui/components/dropdown-menu'
import { MENU_ITEM_UNAVAILABLE } from '#ui/constants/ui'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'

export function MenuActionItem({
  icon: Icon,
  label,
  reason,
  keys,
  variant,
  className,
  onSelect,
}: MenuActionItemProps) {
  const unavailable = Boolean(reason)

  return (
    <Hint label={unavailable ? reason : undefined} side="right">
      <DropdownMenuItem
        variant={variant}
        aria-disabled={unavailable || undefined}
        className={cn(MENU_ITEM_UNAVAILABLE, className)}
        onSelect={(event) => {
          if (unavailable) {
            event.preventDefault()
            return
          }
          onSelect()
        }}
      >
        <Icon aria-hidden />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {keys ? <DropdownMenuShortcut aria-hidden keys={keys} /> : null}
      </DropdownMenuItem>
    </Hint>
  )
}
