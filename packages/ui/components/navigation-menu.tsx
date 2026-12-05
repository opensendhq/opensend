import type { NavigationMenuListItemProps } from '#ui/types/interfaces/ui'
import type { NavigationMenuContentProps, NavigationMenuTriggerProps } from '#ui/types/types/ui'
import { NAVIGATION_MENU_LIST_ITEM_CLASS } from '#ui/constants/ui'
import { EDGE_SURFACE_CLASS } from '#ui/constants/tones'
import { ListItemContent } from '#ui/components/list-item-content'
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui'
import { SOCIAL_PLATFORM_ICONS } from '#ui/constants/ui-icons'
import { Link } from 'react-router'
import { CaretDown } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'
import * as React from 'react'

const NavigationMenu = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
>(({ className, children, ...props }, ref) => (
  <NavigationMenuPrimitive.Root
    ref={ref}
    className={cn('relative z-10 flex max-w-max flex-1 items-center justify-center', className)}
    {...props}
  >
    {children}
    <NavigationMenuViewport />
  </NavigationMenuPrimitive.Root>
))
NavigationMenu.displayName = NavigationMenuPrimitive.Root.displayName

const NavigationMenuList = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
>(({ className, ...props }, ref) => (
  <NavigationMenuPrimitive.List
    ref={ref}
    className={cn('group flex flex-1 list-none items-center justify-center space-x-1', className)}
    {...props}
  />
))
NavigationMenuList.displayName = NavigationMenuPrimitive.List.displayName

const NavigationMenuItem = NavigationMenuPrimitive.Item

const navigationMenuTriggerStyle = cva(
  'group text-muted-foreground inline-flex h-8 w-max cursor-pointer items-center justify-center gap-1 rounded-control bg-transparent px-2.5 py-1 text-support font-medium transition-hover hover:bg-foreground/[0.08] hover:text-accent-foreground focus:text-accent-foreground focus:outline-none focus-visible:bg-foreground/[0.08] disabled:pointer-events-none disabled:cursor-default data-[state=open]:bg-foreground/[0.08] data-[state=open]:text-accent-foreground aria-[current]:bg-foreground/10 aria-[current]:text-foreground',
)

const NavigationMenuTrigger = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Trigger>,
  NavigationMenuTriggerProps
>(({ className, children, href, ...props }, ref) => {
  const face = (
    <>
      {children}
      <CaretDown
        className="duration-(--nav-panel-duration) ease-(--nav-panel-ease) relative top-px size-2.5 opacity-50 transition-transform group-data-[state=open]:rotate-180"
        aria-hidden="true"
      />
    </>
  )

  return (
    <NavigationMenuPrimitive.Trigger
      ref={ref}
      asChild={href !== undefined}
      className={cn(navigationMenuTriggerStyle(), 'group', className)}
      {...props}
    >
      {href !== undefined ? <Link to={href}>{face}</Link> : face}
    </NavigationMenuPrimitive.Trigger>
  )
})
NavigationMenuTrigger.displayName = NavigationMenuPrimitive.Trigger.displayName
const NavigationMenuContent = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Content>,
  NavigationMenuContentProps
>(({ className, nudge = 0, ...props }, ref) => (
  <NavigationMenuPrimitive.Content
    ref={ref}
    data-nav-panel={nudge}
    className={cn(
      'data-[motion=from-end]:animate-in data-[motion=from-start]:animate-in data-[motion=to-end]:animate-out data-[motion=to-start]:animate-out data-[motion^=from-]:fade-in data-[motion^=to-]:fade-out data-[motion=from-end]:slide-in-from-right-3.5 data-[motion=from-start]:slide-in-from-left-3.5 data-[motion=to-end]:slide-out-to-right-3.5 data-[motion=to-start]:slide-out-to-left-3.5 data-[motion^=from-]:fill-mode-backwards ease-(--nav-panel-ease) left-0 top-0 w-full data-[motion^=to-]:pointer-events-none data-[motion^=to-]:z-10 data-[motion^=from-]:delay-[60ms] data-[motion^=from-]:duration-[170ms] data-[motion^=to-]:duration-[110ms] md:absolute md:w-auto',
      className,
    )}
    {...props}
  />
))
NavigationMenuContent.displayName = NavigationMenuPrimitive.Content.displayName

const NavigationMenuLink = NavigationMenuPrimitive.Link

const NavigationMenuViewport = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <div className={cn('absolute left-0 top-full flex justify-center')}>
    <NavigationMenuPrimitive.Viewport
      data-nav-frame
      className={cn(
        EDGE_SURFACE_CLASS,
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out data-[state=open]:slide-in-from-top-1 data-[state=closed]:slide-out-to-top-1 data-[state=open]:duration-(--nav-panel-duration) data-[state=closed]:duration-(--nav-panel-duration) h-(--radix-navigation-menu-viewport-height) md:w-(--radix-navigation-menu-viewport-width) translate-x-(--nav-panel-x) duration-(--nav-panel-duration) ease-(--nav-panel-ease) relative mt-4 w-full overflow-hidden transition-[width,height,translate] md:box-content',
        className,
      )}
      ref={ref}
      {...props}
    />
  </div>
))
NavigationMenuViewport.displayName = NavigationMenuPrimitive.Viewport.displayName

const NavigationMenuIndicator = React.forwardRef<
  React.ElementRef<typeof NavigationMenuPrimitive.Indicator>,
  React.ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Indicator>
>(({ className, ...props }, ref) => (
  <NavigationMenuPrimitive.Indicator
    ref={ref}
    className={cn(
      'data-[state=visible]:animate-in data-[state=hidden]:animate-out data-[state=hidden]:fade-out data-[state=visible]:fade-in z-1 top-full flex h-1.5 items-end justify-center overflow-hidden',
      className,
    )}
    {...props}
  >
    <div className="bg-border relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm shadow-md" />
  </NavigationMenuPrimitive.Indicator>
))
NavigationMenuIndicator.displayName = NavigationMenuPrimitive.Indicator.displayName

const ListItem = React.forwardRef<React.ElementRef<'a'>, NavigationMenuListItemProps>(
  ({ className, title, children, platform, icon: Icon, badge, disabled, href, ...props }, ref) => {
    const IconComponent = platform ? SOCIAL_PLATFORM_ICONS[platform] : null

    const inner = (
      <ListItemContent
        icon={Icon ?? IconComponent}
        iconClassName={Icon ? 'size-3.5' : 'size-3.5 fill-current'}
        title={title}
        badge={badge}
      >
        {children}
      </ListItemContent>
    )

    if (disabled || !href) {
      return (
        <li>
          <span
            aria-disabled="true"
            className={cn(NAVIGATION_MENU_LIST_ITEM_CLASS, 'cursor-default', className)}
          >
            {inner}
          </span>
        </li>
      )
    }

    return (
      <li>
        <NavigationMenuLink asChild>
          <Link
            ref={ref}
            to={href}
            className={cn(
              NAVIGATION_MENU_LIST_ITEM_CLASS,
              'hover:bg-foreground/[0.05] focus-visible:bg-foreground/[0.05]',
              className,
            )}
            {...props}
          >
            {inner}
          </Link>
        </NavigationMenuLink>
      </li>
    )
  },
)
ListItem.displayName = 'ListItem'

export {
  navigationMenuTriggerStyle,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  ListItem,
}
