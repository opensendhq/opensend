import { FloatingBarSlot } from '#ui/components/floating-bar-slot'
import { Sheet, SheetContent, SheetTitle } from '#ui/components/sheet'
import {
  INERT_SHELL,
  SHELL_COLLAPSE_HOTKEY,
  SHELL_FOOTER_CLASS,
  SHELL_FRAME_CLASS,
  SHELL_FRAME_ROUNDED_CLASS,
  SHELL_FRAME_SURFACE_CLASS,
  SHELL_MAIN_SELECTOR,
  SHELL_NAV_CURRENT_SELECTOR,
  SHELL_PANEL_BODY_CLASS,
  SHELL_PANEL_BODY_WIDE_CLASS,
  SHELL_PANEL_CLASS,
  SHELL_PANEL_CLOSED_CLASS,
  SHELL_PANEL_OPEN_CLASS,
  SHELL_PANEL_WIDE_CLASS,
  SHELL_ROOT_CLASS,
  SHELL_ROOT_FRAMED_CLASS,
  SHELL_ROW_CLASS,
  SHELL_ROW_FRAMED_CLASS,
  SHELL_SELECTOR,
  SHELL_SIDEBAR_SLOT_BODY_CLASS,
  SHELL_SIDEBAR_SLOT_CLASS,
  SHELL_SIDEBAR_SLOT_OPEN_CLASS,
  SHELL_SIDEBAR_SLOT_TUCKED_CLASS,
  SHELL_SKIP_CLASS,
  SHELL_WIDE_QUERY,
} from '#ui/constants/shell'
import { useMediaQuery } from '#ui/hooks/use-media-query'
import { useShellPanel } from '#ui/hooks/use-shell-panel'
import { ShellContext } from '#ui/lib/shell-context'
import { cn } from '#ui/lib/utils'
import type { AppShellProps } from '#ui/types/interfaces/shell'
import { useMemo, useState } from 'react'
import { useHotkeys } from 'react-hotkeys-hook'

export function AppShell({
  sidebar,
  children,
  defaultCollapsed = false,
  mobileLabel,
  panel,
  panelOpen = false,
  onPanelOpenChange,
  panelLabel,
  panelWide = false,
  footer,
  skipLabel,
  className,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [studio, setStudio] = useState(false)
  const [bars, setBars] = useState<HTMLElement | null>(null)
  const wide = useMediaQuery(SHELL_WIDE_QUERY)
  const { present, shown, shownWide, turn } = useShellPanel({
    panel,
    open: panelOpen,
    wide: panelWide,
  })
  const docked = Boolean(panel) && wide
  const floating = Boolean(panel) && !wide
  const framed = docked && panelOpen
  const shell = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      mobileOpen,
      setMobileOpen,
      transitions: true,
      studio,
      setStudio,
      framed,
    }),
    [collapsed, mobileOpen, studio, framed],
  )

  useHotkeys(SHELL_COLLAPSE_HOTKEY, () => setCollapsed((current) => !current), {
    preventDefault: true,
  })
  const expanded = useMemo(() => ({ ...shell, collapsed: false }), [shell])
  const beside = useMemo(() => ({ ...shell, setStudio: INERT_SHELL.setStudio }), [shell])

  return (
    <ShellContext value={shell}>
      <div
        data-shell=""
        className={cn(SHELL_ROOT_CLASS, framed && SHELL_ROOT_FRAMED_CLASS, className)}
      >
        {skipLabel ? (
          <button
            type="button"
            className={SHELL_SKIP_CLASS}
            onClick={(event) =>
              event.currentTarget
                .closest(SHELL_SELECTOR)
                ?.querySelector<HTMLElement>(SHELL_MAIN_SELECTOR)
                ?.focus()
            }
          >
            {skipLabel}
          </button>
        ) : null}
        <div className={cn(SHELL_ROW_CLASS, framed && SHELL_ROW_FRAMED_CLASS)}>
          <div
            className={cn(
              SHELL_FRAME_CLASS,
              !(framed && studio) && SHELL_FRAME_SURFACE_CLASS,
              framed && !studio && SHELL_FRAME_ROUNDED_CLASS,
            )}
          >
            <div
              inert={studio}
              className={cn(
                SHELL_SIDEBAR_SLOT_CLASS,
                studio ? SHELL_SIDEBAR_SLOT_TUCKED_CLASS : SHELL_SIDEBAR_SLOT_OPEN_CLASS,
              )}
            >
              <div className={SHELL_SIDEBAR_SLOT_BODY_CLASS}>{sidebar}</div>
            </div>
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetContent
                side="left"
                aria-describedby={undefined}
                className="w-64 max-w-[85vw] gap-0 p-0 sm:max-w-64 [&>aside]:w-full [&>aside]:border-r-0"
                onOpenAutoFocus={(event) => {
                  const sheet = event.currentTarget
                  if (!(sheet instanceof HTMLElement)) return
                  const current = sheet.querySelector<HTMLElement>(SHELL_NAV_CURRENT_SELECTOR)
                  if (!current) return
                  event.preventDefault()
                  current.focus()
                }}
              >
                <SheetTitle className="sr-only">{mobileLabel}</SheetTitle>
                <ShellContext value={expanded}>{sidebar}</ShellContext>
              </SheetContent>
            </Sheet>
            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
              <FloatingBarSlot value={bars}>{children}</FloatingBarSlot>
              <div ref={setBars} className="contents" />
            </div>
          </div>
          {docked ? (
            <div
              inert={!panelOpen}
              className={cn(
                SHELL_PANEL_CLASS,
                panelOpen
                  ? panelWide
                    ? SHELL_PANEL_WIDE_CLASS
                    : SHELL_PANEL_OPEN_CLASS
                  : SHELL_PANEL_CLOSED_CLASS,
              )}
            >
              {present ? (
                <div
                  key={turn}
                  className={shownWide ? SHELL_PANEL_BODY_WIDE_CLASS : SHELL_PANEL_BODY_CLASS}
                >
                  <ShellContext value={beside}>{shown}</ShellContext>
                </div>
              ) : null}
            </div>
          ) : null}
          {floating ? (
            <Sheet open={panelOpen} onOpenChange={onPanelOpenChange}>
              <SheetContent
                side="right"
                aria-describedby={undefined}
                className="w-full max-w-full gap-0 p-0 sm:max-w-[400px] [&>button]:hidden"
              >
                <SheetTitle className="sr-only">{panelLabel}</SheetTitle>
                <ShellContext value={beside}>{shown}</ShellContext>
              </SheetContent>
            </Sheet>
          ) : null}
        </div>
        {footer ? <div className={SHELL_FOOTER_CLASS}>{footer}</div> : null}
      </div>
    </ShellContext>
  )
}
