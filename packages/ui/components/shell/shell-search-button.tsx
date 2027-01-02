import { Hint } from '#ui/components/hint'
import { Kbd } from '#ui/components/kbd'
import { COMMAND_MENU_KEYS } from '#ui/constants/shell'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellSearchButtonProps } from '#ui/types/interfaces/shell'
import { MagnifyingGlass } from '@phosphor-icons/react'

export function ShellSearchButton({
  label,
  keys = COMMAND_MENU_KEYS,
  onClick,
}: ShellSearchButtonProps) {
  const { collapsed } = useShell()

  return (
    <Hint label={collapsed ? label : undefined} side="right">
      <button
        type="button"
        onClick={onClick}
        aria-label={collapsed ? label : undefined}
        className={cn(
          'border-input text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring flex h-[calc(2rem+1.5*var(--control-grow))] w-full cursor-pointer items-center gap-2 rounded-md border px-2 text-sm outline-none focus-visible:ring-2',
          collapsed && 'justify-center px-0',
        )}
      >
        <MagnifyingGlass aria-hidden className="size-3.5 shrink-0" />
        {collapsed ? null : (
          <>
            <span className="min-w-0 flex-1 truncate text-left">{label}</span>
            <Kbd keys={keys} tone="ghost" />
          </>
        )}
      </button>
    </Hint>
  )
}
