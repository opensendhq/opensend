import { Tabs as TabsPrimitive } from 'radix-ui'
import * as React from 'react'

import { cn } from '#ui/lib/utils'
import type { TabsContentProps } from '#ui/types/types/ui'
import { TAB_PANEL_ENTER_CLASS } from '#ui/constants/ui'

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  TabsContentProps
>(({ className, animated = true, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      'ring-offset-background focus-visible:ring-ring mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
      animated && TAB_PANEL_ENTER_CLASS,
      props.forceMount && 'data-[state=inactive]:hidden',
      className,
    )}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

export { TabsContent }
