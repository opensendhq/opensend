import { SHELL_STATUS_BAR_CLASS } from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { ShellStatusBarProps } from '#ui/types/interfaces/shell'

export function ShellStatusBar({ children, actions, className }: ShellStatusBarProps) {
  return (
    <footer className={cn(SHELL_STATUS_BAR_CLASS, className)}>
      <div className="flex min-w-0 items-center gap-1">{children}</div>
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </footer>
  )
}
