import { Hint } from '#ui/components/hint'
import { TabIndicator } from '#ui/components/tab-indicator'
import {
  SHELL_NAV_ICON_CLASS,
  SHELL_NAV_INDICATOR_CLASS,
  SHELL_NAV_ITEM_CLASS,
} from '#ui/constants/shell'
import { TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import { useShell } from '#ui/hooks/use-shell'
import { cn } from '#ui/lib/utils'
import type { ShellNavItemProps } from '#ui/types/interfaces/shell'
import { Link } from 'react-router'

export function ShellNavItem({ item, active, indicatorId, onSelect }: ShellNavItemProps) {
  const { collapsed, setMobileOpen } = useShell()
  const Icon = item.icon
  const className = cn(SHELL_NAV_ITEM_CLASS, collapsed && 'justify-center px-0')

  const choose = () => {
    setMobileOpen(false)
    onSelect?.(item)
  }

  const face = (
    <>
      {active ? (
        <TabIndicator
          layoutId={indicatorId}
          variant={TAB_INDICATOR_VARIANTS.PILL}
          className={SHELL_NAV_INDICATOR_CLASS}
        />
      ) : null}
      <Icon aria-hidden weight={active ? 'fill' : undefined} className={SHELL_NAV_ICON_CLASS} />
      {collapsed ? null : <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      {collapsed || item.count === undefined ? null : (
        <span className="text-muted-foreground shrink-0 font-mono text-xs tabular-nums">
          {item.count}
        </span>
      )}
      {collapsed || !item.badge ? null : (
        <span className="border-info-border bg-info-surface text-info-text shrink-0 rounded-full border px-1.5 text-[11px] font-medium leading-4">
          {item.badge}
        </span>
      )}
    </>
  )

  return (
    <Hint label={collapsed ? item.label : undefined} side="right">
      {item.href && !item.disabled ? (
        <Link
          to={item.href}
          viewTransition
          aria-current={active ? 'page' : undefined}
          aria-label={collapsed ? item.label : undefined}
          className={className}
          onClick={choose}
        >
          {face}
        </Link>
      ) : (
        <button
          type="button"
          aria-current={active ? 'page' : undefined}
          aria-disabled={item.disabled || undefined}
          aria-label={collapsed ? item.label : undefined}
          className={className}
          onClick={item.disabled ? undefined : choose}
        >
          {face}
        </button>
      )}
    </Hint>
  )
}
