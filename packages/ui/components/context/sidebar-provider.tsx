import type { SidebarProviderProps } from '#ui/types/interfaces/context'
import type { SidebarContextValue } from '#ui/types/types/context'
import { SIDEBAR_WIDTH, SIDEBAR_WIDTH_ICON } from '#ui/constants/sidebar'
import { writeUiPref } from '#ui/lib/ui-prefs'
import { SIDEBAR_STATES } from '#ui/constants/context'
import { UI_PREF_KEYS } from '#ui/constants/ui-prefs'
import { useIsMobile } from '#ui/hooks/use-is-mobile'
import { useUiPref } from '#ui/hooks/use-ui-pref'
import { cn } from '#ui/lib/utils'
import * as React from 'react'
import { SidebarContext } from '#ui/components/context/sidebar-provider/sidebar-context'

export const SidebarProvider = React.forwardRef<HTMLDivElement, SidebarProviderProps>(
  (
    {
      defaultOpen = true,
      open: openProp,
      onOpenChange: setOpenProp,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const isMobile = React.useDeferredValue(useIsMobile())
    const [openMobile, setOpenMobile] = React.useState(false)

    const openPref = useUiPref(UI_PREF_KEYS.SIDEBAR_OPEN)
    const _open = typeof openPref === 'boolean' ? openPref : defaultOpen
    const open = openProp ?? _open
    const setOpen = React.useCallback(
      (value: boolean | ((value: boolean) => boolean)) => {
        const openState = typeof value === 'function' ? value(open) : value
        if (setOpenProp) {
          setOpenProp(openState)
        }

        writeUiPref(UI_PREF_KEYS.SIDEBAR_OPEN, openState)
      },
      [setOpenProp, open],
    )

    const toggleSidebar = React.useCallback(() => {
      return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open)
    }, [isMobile, setOpen, setOpenMobile])

    const state = open ? SIDEBAR_STATES.EXPANDED : SIDEBAR_STATES.COLLAPSED

    const contextValue = React.useMemo<SidebarContextValue>(
      () => ({
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }),
      [
        state,
        open,
        setOpen,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      ],
    )

    return (
      <SidebarContext.Provider value={contextValue}>
        <div
          style={
            {
              '--sidebar-width': SIDEBAR_WIDTH,
              '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            'group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full',
            className,
          )}
          ref={ref}
          {...props}
        >
          {children}
        </div>
      </SidebarContext.Provider>
    )
  },
)
SidebarProvider.displayName = 'SidebarProvider'
