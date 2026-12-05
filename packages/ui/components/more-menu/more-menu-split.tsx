import { DropdownMenuTrigger } from '#ui/components/dropdown-menu'
import {
  MORE_MENU_SPLIT_ACTION_CLASS,
  MORE_MENU_SPLIT_CLASS,
  MORE_MENU_SPLIT_DOTS_CLASS,
} from '#ui/constants/ui'
import type { MoreMenuSplitProps } from '#ui/types/interfaces/ui'
import { DotsThree } from '@phosphor-icons/react'
import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'

export function MoreMenuSplit({ action, name }: MoreMenuSplitProps) {
  const { label, icon: Icon, iconOnly, onClick } = action

  return (
    <div className={MORE_MENU_SPLIT_CLASS}>
      <Hint label={iconOnly ? label : undefined}>
        <Button
          type="button"
          aria-label={iconOnly ? label : undefined}
          className={MORE_MENU_SPLIT_ACTION_CLASS}
          onClick={onClick}
        >
          <Icon weight="bold" />
          {iconOnly ? null : label}
        </Button>
      </Hint>
      <Hint label={name}>
        <DropdownMenuTrigger asChild>
          <Button type="button" aria-label={name} className={MORE_MENU_SPLIT_DOTS_CLASS}>
            <DotsThree weight="bold" />
          </Button>
        </DropdownMenuTrigger>
      </Hint>
    </div>
  )
}
