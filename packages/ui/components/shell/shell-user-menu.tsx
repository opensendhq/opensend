import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { EntityAvatar } from '#ui/components/entity-avatar'
import { NavUserIdentity } from '#ui/components/nav-user-identity'
import { ShellMenuItems } from '#ui/components/shell/shell-menu-items'
import { SHELL_TRIGGER_CLASS } from '#ui/constants/shell'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellUserMenuProps } from '#ui/types/interfaces/shell'
import { DotsThree } from '@phosphor-icons/react'

export function ShellUserMenu({ user, actions, 'aria-label': ariaLabel }: ShellUserMenuProps) {
  const { collapsed } = useShell()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={collapsed ? ariaLabel : undefined}
        className={cn(SHELL_TRIGGER_CLASS, collapsed && 'justify-center p-1')}
      >
        <EntityAvatar id={user.id} src={user.imageUrl} name={user.name} decorative className="size-7" />
        {collapsed ? null : (
          <>
            <span className="sr-only">{ariaLabel}</span>
            <span className="min-w-0 flex-1">
              <span className="text-foreground block truncate text-sm font-medium leading-tight">
                {user.name}
              </span>
              <span className="text-muted-foreground block truncate text-xs leading-tight">
                {user.email}
              </span>
            </span>
            <DotsThree aria-hidden weight="bold" className="text-muted-foreground size-4 shrink-0" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="w-60">
        <NavUserIdentity userId={user.id} name={user.name} email={user.email} image={user.imageUrl} />
        <DropdownMenuSeparator />
        <ShellMenuItems actions={actions} />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
