import { DropdownMenuItem } from '#ui/components/dropdown-menu'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '#ui/constants/ui'
import type { ShellMenuItemsProps } from '#ui/types/interfaces/shell'
import { PageLink } from '#ui/components/page-link'

export function ShellMenuItems({ actions }: ShellMenuItemsProps) {
  return (
    <>
      {actions.map((action) => {
        const Icon = action.icon
        const face = (
          <>
            <Icon aria-hidden />
            <span className="min-w-0 truncate">{action.label}</span>
            {action.mark}
          </>
        )
        const variant = action.destructive
          ? DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE
          : DROPDOWN_MENU_ITEM_VARIANTS.DEFAULT

        if (action.href && action.external) {
          return (
            <DropdownMenuItem key={action.id} variant={variant} asChild>
              <a href={action.href} target="_blank" rel="noreferrer" className="no-underline">
                {face}
              </a>
            </DropdownMenuItem>
          )
        }

        return action.href ? (
          <DropdownMenuItem key={action.id} variant={variant} asChild>
            <PageLink
              to={action.href}
              viewTransition
              current={action.current || undefined}
              className="aria-[current=page]:text-foreground aria-[current=page]:bg-(--glass-fill) no-underline"
            >
              {face}
            </PageLink>
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem key={action.id} variant={variant} onSelect={action.onSelect}>
            {face}
          </DropdownMenuItem>
        )
      })}
    </>
  )
}
