import { DATA_TABLE_ROW_LINK_CLASS } from '#ui/constants/ui'
import type { DataTableRowLinkProps } from '#ui/types/interfaces/ui'
import { useShell } from '#ui/hooks/use-shell'
import { Link } from 'react-router'
import { cn } from '#ui/lib/utils'

export function DataTableRowLink({
  href,
  state,
  onClick,
  label,
  current,
  children,
}: DataTableRowLinkProps) {
  const { transitions } = useShell()

  if (href) {
    return (
      <Link
        to={href}
        state={state}
        viewTransition={transitions}
        data-row-link=""
        aria-label={label}
        aria-current={current || undefined}
        className={DATA_TABLE_ROW_LINK_CLASS}
      >
        {children}
      </Link>
    )
  }

  return (
    <button
      type="button"
      data-row-link=""
      onClick={onClick}
      aria-label={label}
      aria-current={current || undefined}
      className={cn(DATA_TABLE_ROW_LINK_CLASS, 'text-left')}
    >
      {children}
    </button>
  )
}
