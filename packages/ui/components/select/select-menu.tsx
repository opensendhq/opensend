import { PopoverContent } from '#ui/components/popover'
import { SelectMenuList } from '#ui/components/select/select-menu-list'
import { SELECT_MENU_CLASS, SELECT_MENU_VARS } from '#ui/constants/select'
import { MENU_CONTENT_RADIUS, POPOVER_ALIGNS } from '#ui/constants/ui'
import { keepKeysInLayer } from '#ui/lib/layer-stack'
import { cn } from '#ui/lib/utils'
import type { SelectMenuProps } from '#ui/types/interfaces/select'

export function SelectMenu({ className, align = POPOVER_ALIGNS.START, ...props }: SelectMenuProps) {
  return (
    <PopoverContent
      align={align}
      className={cn(MENU_CONTENT_RADIUS, SELECT_MENU_CLASS, className)}
      style={SELECT_MENU_VARS}
      onKeyDown={keepKeysInLayer}
      {...props}
    >
      <SelectMenuList />
    </PopoverContent>
  )
}
