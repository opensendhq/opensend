import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#ui/components/dropdown-menu'
import { EntityAvatar } from '#ui/components/entity-avatar'
import { ShellMenuItems } from '#ui/components/shell/shell-menu-items'
import { SHELL_NAV_LABEL_CLASS, SHELL_TRIGGER_CLASS } from '#ui/constants/shell'
import { ENTITY_KINDS } from '#ui/constants/ui'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellWorkspaceSwitcherProps } from '#ui/types/interfaces/shell'
import { CaretUpDown, Check } from '@phosphor-icons/react'
import { Fragment } from 'react'

export function ShellWorkspaceSwitcher({
  workspaces,
  currentId,
  onSelect,
  actions,
  groups,
  heading,
  'aria-label': ariaLabel,
}: ShellWorkspaceSwitcherProps) {
  const { collapsed } = useShell()
  const current = workspaces.find((workspace) => workspace.id === currentId) ?? workspaces[0]

  if (!current) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={collapsed ? ariaLabel : undefined}
        className={cn(SHELL_TRIGGER_CLASS, collapsed && 'justify-center p-1')}
      >
        <EntityAvatar
          id={current.id}
          src={current.imageUrl}
          name={current.name}
          kind={ENTITY_KINDS.ORG}
          square
          decorative
          className="size-7 rounded-md"
        />
        {collapsed ? null : (
          <>
            <span className="sr-only">{ariaLabel}</span>
            <span className="min-w-0 flex-1">
              <span className="text-foreground block truncate text-sm font-semibold leading-tight">
                {current.name}
              </span>
              {current.caption ? (
                <span className="text-muted-foreground block truncate text-xs leading-tight">
                  {current.caption}
                </span>
              ) : null}
            </span>
            <CaretUpDown aria-hidden className="text-muted-foreground size-3.5 shrink-0" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-(--radix-dropdown-menu-content-available-height) w-60 overflow-y-auto"
      >
        <DropdownMenuLabel className={cn(SHELL_NAV_LABEL_CLASS, 'pb-1 pt-1.5')}>
          {heading}
        </DropdownMenuLabel>
        {workspaces.map((workspace) => (
          <DropdownMenuItem
            key={workspace.id}
            data-current={workspace.id === current.id || undefined}
            onSelect={workspace.id === current.id ? undefined : () => onSelect?.(workspace)}
          >
            <EntityAvatar
              id={workspace.id}
              src={workspace.imageUrl}
              name={workspace.name}
              kind={ENTITY_KINDS.ORG}
              square
              className="size-5 rounded"
            />
            <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
            {workspace.id === current.id ? <Check aria-hidden className="size-3.5" /> : null}
          </DropdownMenuItem>
        ))}
        {actions?.length ? <ShellMenuItems actions={actions} /> : null}
        {groups?.map((group) => (
          <Fragment key={group.id}>
            <DropdownMenuSeparator />
            {group.heading ? (
              <DropdownMenuLabel className={cn(SHELL_NAV_LABEL_CLASS, 'pb-1 pt-1.5')}>
                {group.heading}
              </DropdownMenuLabel>
            ) : null}
            <ShellMenuItems actions={group.actions} />
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
