import { Button } from '#ui/components/button'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellMobileBarProps } from '#ui/types/interfaces/shell'
import { List } from '@phosphor-icons/react'

export function ShellMobileBar({ children, menuLabel, className }: ShellMobileBarProps) {
  const { setMobileOpen, studio } = useShell()

  if (studio) return null

  return (
    <header
      className={cn(
        'bg-background flex h-12 shrink-0 items-center gap-2 border-b px-3 lg:hidden',
        className,
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="iconCompact"
        aria-label={menuLabel}
        onClick={() => setMobileOpen(true)}
      >
        <List />
      </Button>
      <div className="text-foreground flex min-w-0 flex-1 items-center">{children}</div>
    </header>
  )
}
