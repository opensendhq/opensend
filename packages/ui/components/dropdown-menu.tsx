import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import { CaretRight, Check } from '@phosphor-icons/react'
import * as React from 'react'

import {
  DESTRUCTIVE_ITEM,
  DROPDOWN_MENU_ITEM_VARIANTS,
  WARNING_ITEM,
  MENU_CONTENT_RADIUS,
  MENU_ITEM_CHECKED,
  MENU_ITEM_GAP,
  MENU_ITEM_RADIUS,
  MENU_ITEM_HIGHLIGHT,
  MENU_COLLISION_PADDING,
  MENU_POINTER_PLACEMENT,
  MENU_SIDE_OFFSET,
  MENU_SUB_ALIGN_OFFSET,
  MENU_SUB_SIDE_OFFSET,
  SUBMENU_CARET_CLASS,
} from '#ui/constants/ui'
import type {
  DropdownMenuItemProps,
  DropdownMenuLabelProps,
  DropdownMenuSubTriggerProps,
  KbdProps,
} from '#ui/types/interfaces/ui'
import type { DropdownMenuProps } from '#ui/types/types/ui'
import { startedInsideNestedLayer } from '#ui/components/menu-layers'
import { runMenuShortcut, shortcutOf } from '#ui/lib/menu-shortcuts'
import { LayerChainContext } from '#ui/lib/layer-chain-context'
import { useLayerOpen } from '#ui/hooks/use-layer-open'
import { CheckboxMark } from '#ui/components/checkbox-mark'
import { MenuPointContext } from '#ui/lib/row-menu-context'
import { NewTabMark } from '#ui/components/new-tab-mark'
import { Kbd } from '#ui/components/kbd'
import { cn } from '#ui/lib/utils'

function DropdownMenu({ open, defaultOpen, onOpenChange, children, ...props }: DropdownMenuProps) {
  const layer = useLayerOpen({ open, defaultOpen, onOpenChange })

  return (
    <LayerChainContext value={layer.chain}>
      <DropdownMenuPrimitive.Root {...props} open={layer.open} onOpenChange={layer.setOpen}>
        {children}
      </DropdownMenuPrimitive.Root>
    </LayerChainContext>
  )
}

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuSub = DropdownMenuPrimitive.Sub

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  DropdownMenuSubTriggerProps
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      MENU_ITEM_RADIUS,
      MENU_ITEM_HIGHLIGHT,
      'focus:text-accent-foreground data-[state=open]:text-accent-foreground outline-hidden flex cursor-pointer select-none items-center gap-2 px-2 py-1.5 text-sm transition-hover data-[state=open]:bg-[var(--glass-fill)] [&>svg]:pointer-events-none [&>svg]:size-4 [&>svg]:shrink-0',
      inset && 'pl-8',
      className,
    )}
    {...props}
  >
    {children}
    <CaretRight aria-hidden className={SUBMENU_CARET_CLASS} />
  </DropdownMenuPrimitive.SubTrigger>
))
DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(
  (
    {
      className,
      sideOffset = MENU_SUB_SIDE_OFFSET,
      alignOffset = MENU_SUB_ALIGN_OFFSET,
      collisionPadding = MENU_COLLISION_PADDING,
      ...props
    },
    ref,
  ) => (
    <DropdownMenuPrimitive.SubContent
      ref={ref}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      collisionPadding={collisionPadding}
      className={cn(
        MENU_CONTENT_RADIUS,
        'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-99999 min-w-32 max-w-(--radix-dropdown-menu-content-available-width) overflow-hidden border p-1 shadow-lg ds:shadow-overlay',
        '[--surface:var(--popover)]',
        MENU_ITEM_GAP,
        className,
      )}
      {...props}
    />
  ),
)
DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(
  (
    {
      className,
      sideOffset = MENU_SIDE_OFFSET,
      collisionPadding = MENU_COLLISION_PADDING,
      onInteractOutside,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const point = React.use(MenuPointContext)
    return (
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          key={point ? `${point.x}:${point.y}` : undefined}
          ref={ref}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            runMenuShortcut(event)
          }}
          onInteractOutside={(event) => {
            onInteractOutside?.(event)
            if (event.defaultPrevented) return
            if (startedInsideNestedLayer(event.detail.originalEvent)) event.preventDefault()
          }}
          className={cn(
            MENU_CONTENT_RADIUS,
            'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-99999 isolate min-w-32 max-w-(--radix-dropdown-menu-content-available-width) border p-1 shadow-md ds:shadow-overlay',

            '[--surface:var(--popover)]',

            MENU_ITEM_GAP,
            className,
          )}
          {...props}
          {...(point ? MENU_POINTER_PLACEMENT : null)}
        />
      </DropdownMenuPrimitive.Portal>
    )
  },
)
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName
const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  DropdownMenuItemProps
>(
  (
    { className, inset, variant = DROPDOWN_MENU_ITEM_VARIANTS.DEFAULT, children, ...props },
    ref,
  ) => {
    const link =
      props.asChild && React.isValidElement<React.AnchorHTMLAttributes<HTMLAnchorElement>>(children)
        ? children
        : null
    const opensNewTab = link?.props.target === '_blank'

    return (
      <DropdownMenuPrimitive.Item
        ref={ref}
        className={cn(
          MENU_ITEM_RADIUS,
          MENU_ITEM_HIGHLIGHT,
          'focus:text-accent-foreground outline-hidden data-disabled:pointer-events-none data-disabled:cursor-default relative flex cursor-pointer select-none items-center gap-2 px-2 py-1.5 text-sm transition-hover [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
          inset && 'pl-8',
          variant === DROPDOWN_MENU_ITEM_VARIANTS.WARNING && WARNING_ITEM,
          variant === DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE && DESTRUCTIVE_ITEM,
          className,
        )}
        {...props}
      >
        {link && opensNewTab
          ? React.cloneElement(
              link,
              undefined,
              link.props.children,
              <NewTabMark className="ml-auto" />,
            )
          : children}
      </DropdownMenuPrimitive.Item>
    )
  },
)
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      MENU_ITEM_RADIUS,
      MENU_ITEM_HIGHLIGHT,
      'focus:text-accent-foreground outline-hidden data-disabled:pointer-events-none data-disabled:cursor-default relative flex cursor-pointer select-none items-center py-1.5 pl-2 pr-8 text-sm transition-hover',
      MENU_ITEM_CHECKED,
      className,
    )}
    checked={checked}
    {...props}
  >
    <CheckboxMark checked={checked} className="absolute right-2" />
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
))
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      MENU_ITEM_RADIUS,
      MENU_ITEM_HIGHLIGHT,
      'focus:text-accent-foreground outline-hidden data-disabled:pointer-events-none data-disabled:cursor-default relative flex cursor-pointer select-none items-center py-1.5 pl-2 pr-8 text-sm transition-hover',
      MENU_ITEM_CHECKED,
      className,
    )}
    {...props}
  >
    <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
))
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  DropdownMenuLabelProps
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn('px-2 py-1.5 text-sm font-semibold', inset && 'pl-8', className)}
    {...props}
  />
))
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn('bg-muted ds:bg-border -mx-1 my-1 h-px', className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName

const DropdownMenuShortcut = ({ className, keys, ...props }: Omit<KbdProps, 'tone'>) => {
  return (
    <Kbd
      tone="ghost"
      keys={keys}
      data-menu-shortcut={shortcutOf(keys)}
      className={cn('ms-auto', className)}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut'

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
}
