import { Button } from '#ui/components/button'
import { Hint } from '#ui/components/hint'
import { SHELL_COLLAPSE_KEYS } from '#ui/constants/shell'
import { useShell } from '#ui/hooks/use-shell'
import type { ShellBrandProps } from '#ui/types/interfaces/shell'
import { SidebarSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '#ui/components/page-link'

export function ShellBrand({ logo, mark, href, label, actions }: ShellBrandProps) {
  const { collapsed, setCollapsed } = useShell()
  const toggleLabel = m['app.sidebarToggle.label']()

  if (collapsed) {
    return (
      <Hint label={toggleLabel} keys={SHELL_COLLAPSE_KEYS}>
        <button
          type="button"
          aria-label={toggleLabel}
          aria-expanded={false}
          onClick={() => setCollapsed(false)}
          className="text-foreground hover:bg-accent focus-visible:ring-ring group/brand relative mx-auto flex size-9 cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-2"
        >
          <span className="transition-hover group-hover/brand:opacity-0 group-focus-visible/brand:opacity-0">
            {mark}
          </span>
          <SidebarSimple className="text-muted-foreground absolute size-4 opacity-0 transition-hover group-hover/brand:opacity-100 group-focus-visible/brand:opacity-100" />
        </button>
      </Hint>
    )
  }

  return (
    <div className="flex h-9 items-center justify-between gap-2 pl-1.5">
      <PageLink
        to={href}
        viewTransition
        aria-label={label}
        className="text-foreground flex min-w-0 items-center no-underline"
      >
        {logo}
      </PageLink>
      <div className="flex shrink-0 items-center gap-0.5">
        {actions}
        <Hint label={toggleLabel} keys={SHELL_COLLAPSE_KEYS}>
          <Button
            type="button"
            variant="quiet"
            size="iconCompact"
            aria-label={toggleLabel}
            aria-expanded
            onClick={() => setCollapsed(true)}
            className="hidden shrink-0 lg:inline-flex"
          >
            <SidebarSimple />
          </Button>
        </Hint>
      </div>
    </div>
  )
}
