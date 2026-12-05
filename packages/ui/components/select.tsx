import { Check, CaretDown, CaretUp } from '@phosphor-icons/react'
import { Select as SelectPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import * as React from 'react'

import { PopoverTrigger } from '#ui/components/popover'
import { SelectMenu } from '#ui/components/select/select-menu'
import { SelectSearchable } from '#ui/components/select/select-searchable'
import { LIST_NAV_KEY_SET } from '#ui/constants/search'
import { SELECT_PARTS, SELECT_SEARCH_FROM } from '#ui/constants/select'
import {
  MENU_CONTENT_RADIUS,
  MENU_ITEM_CHECKED,
  MENU_ITEM_GAP,
  MENU_ITEM_RADIUS,
  MENU_ITEM_HIGHLIGHT,
  MENU_SIDE_OFFSET,
  SELECT_CARET_CLASS,
  SELECT_TRIGGER_CLASS,
  SELECT_CONTENT_DEFAULT_POSITION,
} from '#ui/constants/ui'
import type { SelectProps } from '#ui/types/interfaces/select'
import type { SelectItemProps, SelectTriggerProps } from '#ui/types/interfaces/ui'
import { keepKeysInLayer } from '#ui/lib/layer-stack'
import { selectContentOf, selectCount, selectSectionsOf } from '#ui/lib/select'
import { SelectContext } from '#ui/lib/select-context'
import { cn } from '#ui/lib/utils'

function Select({ children, custom, ...props }: SelectProps) {
  const sections = selectSectionsOf(selectContentOf(children))

  if (custom === undefined && selectCount(sections) < SELECT_SEARCH_FROM) {
    return <SelectPrimitive.Root {...props}>{children}</SelectPrimitive.Root>
  }

  return (
    <SelectSearchable sections={sections} custom={custom} {...props}>
      {children}
    </SelectSearchable>
  )
}

const SelectGroup = Object.assign(
  React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Group>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Group>
  >((props, ref) => <SelectPrimitive.Group ref={ref} {...props} />),
  { selectPart: SELECT_PARTS.GROUP },
)
SelectGroup.displayName = SelectPrimitive.Group.displayName

const SelectValue = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Value>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value>
>(({ placeholder, children, className, ...props }, ref) => {
  const select = React.use(SelectContext)

  if (!select) {
    return (
      <SelectPrimitive.Value
        ref={ref}
        data-select-value
        placeholder={placeholder}
        className={className}
        {...props}
      >
        {children}
      </SelectPrimitive.Value>
    )
  }

  const typed = select.custom && select.value !== '' ? select.value : undefined

  return (
    <span ref={ref} data-select-value className={cn('pointer-events-none', className)}>
      {children ?? select.selected?.label ?? typed ?? placeholder}
    </span>
  )
})
SelectValue.displayName = SelectPrimitive.Value.displayName

const selectTriggerVariants = cva(SELECT_TRIGGER_CLASS, {
  variants: {
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-9 px-3 text-sm',
      lg: 'h-11 px-4 text-[15px]',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  SelectTriggerProps
>(({ className, size, children, onKeyDown, disabled, ...props }, ref) => {
  const select = React.use(SelectContext)
  const classes = cn(selectTriggerVariants({ size }), className)

  if (!select) {
    return (
      <SelectPrimitive.Trigger
        ref={ref}
        className={classes}
        onKeyDown={onKeyDown}
        disabled={disabled}
        {...props}
      >
        {children}
        <SelectPrimitive.Icon asChild>
          <CaretDown aria-hidden className={SELECT_CARET_CLASS} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
    )
  }

  const filled = select.selected !== undefined || (select.custom && select.value !== '')

  return (
    <PopoverTrigger asChild>
      <button
        ref={ref}
        type="button"
        {...props}
        role="combobox"
        aria-expanded={select.open}
        disabled={select.disabled || disabled}
        data-placeholder={filled ? undefined : ''}
        className={classes}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || !LIST_NAV_KEY_SET.has(event.key)) return
          event.preventDefault()
          select.setOpen(true)
        }}
      >
        {children}
        <CaretDown aria-hidden className={SELECT_CARET_CLASS} />
      </button>
    </PopoverTrigger>
  )
})
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      'flex cursor-pointer items-center justify-center rounded-t-[inherit] py-1',
      className,
    )}
    {...props}
  >
    <CaretUp className="h-4 w-4" />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      'flex cursor-pointer items-center justify-center rounded-b-[inherit] py-1',
      className,
    )}
    {...props}
  >
    <CaretDown className="h-4 w-4" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

const SelectContent = Object.assign(
  React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
  >(
    (
      {
        className,
        children,
        position = SELECT_CONTENT_DEFAULT_POSITION,
        sideOffset = MENU_SIDE_OFFSET,
        onKeyDown,
        ...props
      },
      ref,
    ) => {
      const select = React.use(SelectContext)

      if (select) {
        return (
          <SelectMenu
            className={className}
            align={props.align}
            side={props.side}
            sideOffset={sideOffset}
          />
        )
      }

      return (
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            ref={ref}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              keepKeysInLayer(event)
            }}
            className={cn(
              MENU_CONTENT_RADIUS,
              'bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 max-h-(--radix-select-content-available-height) max-w-(--radix-select-content-available-width) origin-(--radix-select-content-transform-origin) z-99999 relative min-w-32 overflow-y-auto overflow-x-hidden border shadow-md ds:shadow-overlay',
              className,
            )}
            position={position}
            data-nested-layer
            sideOffset={sideOffset}
            {...props}
          >
            <SelectScrollUpButton />

            <SelectPrimitive.Viewport
              className={cn(
                'p-1',
                MENU_ITEM_GAP,
                position === 'popper' &&
                  'h-(--radix-select-trigger-height) min-w-(--radix-select-trigger-width) w-full',
              )}
            >
              {children}
            </SelectPrimitive.Viewport>
            <SelectScrollDownButton />
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      )
    },
  ),
  { selectPart: SELECT_PARTS.CONTENT },
)
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = Object.assign(
  React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Label>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
  >(({ className, ...props }, ref) => (
    <SelectPrimitive.Label
      ref={ref}
      className={cn('px-2 py-1.5 text-sm font-semibold', className)}
      {...props}
    />
  )),
  { selectPart: SELECT_PARTS.LABEL },
)
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = Object.assign(
  React.forwardRef<React.ElementRef<typeof SelectPrimitive.Item>, SelectItemProps>(
    ({ className, children, description, hint, keywords: _keywords, ...props }, ref) => (
      <SelectPrimitive.Item
        ref={ref}
        className={cn(
          MENU_ITEM_RADIUS,
          MENU_ITEM_HIGHLIGHT,
          'focus:text-accent-foreground outline-hidden data-disabled:pointer-events-none data-disabled:cursor-default relative flex w-full cursor-pointer select-none items-center py-1.5 pl-2 pr-8 text-sm transition-hover',
          MENU_ITEM_CHECKED,
          description && 'flex-col items-start gap-0.5',
          className,
        )}
        {...props}
      >
        <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
          <SelectPrimitive.ItemIndicator>
            <Check className="h-4 w-4" />
          </SelectPrimitive.ItemIndicator>
        </span>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        {hint ? (
          <span className="text-muted-foreground text-caption ms-auto shrink-0 ps-3">{hint}</span>
        ) : null}
        {description ? (
          <span className="text-muted-foreground text-[11px] leading-snug">{description}</span>
        ) : null}
      </SelectPrimitive.Item>
    ),
  ),
  { selectPart: SELECT_PARTS.ITEM },
)
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = Object.assign(
  React.forwardRef<
    React.ElementRef<typeof SelectPrimitive.Separator>,
    React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
  >(({ className, ...props }, ref) => (
    <SelectPrimitive.Separator
      ref={ref}
      className={cn('bg-muted -mx-1 my-1 h-px', className)}
      {...props}
    />
  )),
  { selectPart: SELECT_PARTS.SEPARATOR },
)
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  selectTriggerVariants,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
}
