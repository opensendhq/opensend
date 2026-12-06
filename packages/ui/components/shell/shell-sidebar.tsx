import {
  SHELL_SIDEBAR_CLASS,
  SHELL_SIDEBAR_COLLAPSED_WIDTH_CLASS,
  SHELL_SIDEBAR_WIDTH_CLASS,
} from '#ui/constants/shell'
import { PixelField } from '#ui/components/pixel-field'
import { ScrollFade } from '#ui/components/scroll-fade'
import { PIXEL_EDGE_CELL, PIXEL_PATTERNS } from '#ui/constants/pixel'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellSidebarProps } from '#ui/types/interfaces/shell'

export function ShellSidebar({ header, footer, children, className }: ShellSidebarProps) {
  const { collapsed } = useShell()

  return (
    <aside
      data-collapsed={collapsed || undefined}
      className={cn(
        SHELL_SIDEBAR_CLASS,
        collapsed ? SHELL_SIDEBAR_COLLAPSED_WIDTH_CLASS : SHELL_SIDEBAR_WIDTH_CLASS,
        className,
      )}
    >
      {header ? <div className="flex shrink-0 flex-col gap-1.5 p-2">{header}</div> : null}
      <ScrollFade className="flex-1 overflow-x-hidden p-2">{children}</ScrollFade>
      <div
        aria-hidden
        className="text-gray-a6 pointer-events-none h-12 min-h-0 shrink select-none"
      >
        <PixelField pattern={PIXEL_PATTERNS.RISE} cell={PIXEL_EDGE_CELL} alive={false} />
      </div>
      {footer ? <div className="flex shrink-0 flex-col gap-1.5 p-2">{footer}</div> : null}
    </aside>
  )
}
