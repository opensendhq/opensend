import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '#ui/components/dropdown-menu'
import { CaretDown, DotsThree } from '@phosphor-icons/react'
import type { MoreMenuProps } from '#ui/types/interfaces/ui'
import { MoreMenuSplit } from '#ui/components/more-menu/more-menu-split'
import { Spinner } from '#ui/components/spinner'
import {
  CONTROL_TRIGGER_ICON_CLASS,
  CONTROL_TRIGGER_ICON_ONLY_CLASSES,
  CONTROL_TRIGGER_SIZES,
  CONTROL_TRIGGER_WIDTHS,
  SELECT_CARET_CLASS,
} from '#ui/constants/ui'
import { Hint } from '#ui/components/hint'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import { controlTriggerVariants } from '#ui/lib/control-trigger'
import { ShellMenuSlotContext } from '#ui/lib/shell-menu-slot-context'
import { use } from 'react'
import { createPortal } from 'react-dom'

export function MoreMenu({
  label,
  iconOnly,
  header = false,
  busy,
  contentClassName,
  action,
  children,
}: MoreMenuProps) {
  const name = label ?? m['app.moreMenu.label']()
  const slot = use(ShellMenuSlotContext)
  const placed = header && slot !== undefined

  const size = placed ? CONTROL_TRIGGER_SIZES.SM : CONTROL_TRIGGER_SIZES.MD

  const menu = (
    <DropdownMenu>
      {action ? (
        <MoreMenuSplit action={action} name={name} />
      ) : (
        <Hint label={iconOnly ? name : undefined}>
          <DropdownMenuTrigger
            aria-label={iconOnly ? name : undefined}
            aria-busy={busy || undefined}
            className={cn(
              controlTriggerVariants({ size, width: CONTROL_TRIGGER_WIDTHS.FIT }),
              iconOnly && CONTROL_TRIGGER_ICON_ONLY_CLASSES[size],
            )}
          >
            {busy ? (
              <Spinner className="size-3.5" />
            ) : (
              <DotsThree weight="bold" className={CONTROL_TRIGGER_ICON_CLASS} />
            )}
            {iconOnly ? null : <span className="truncate">{name}</span>}
            {iconOnly ? null : <CaretDown aria-hidden className={SELECT_CARET_CLASS} />}
          </DropdownMenuTrigger>
        </Hint>
      )}
      <DropdownMenuContent align="end" className={cn('w-56', contentClassName)}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  if (!placed) return menu

  return slot ? createPortal(menu, slot) : null
}
