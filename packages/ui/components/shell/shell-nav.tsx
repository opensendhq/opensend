import { ShellNavItem } from '#ui/components/shell/shell-nav-item'
import { SHELL_NAV_FOCUS_SELECTOR, SHELL_NAV_LABEL_CLASS } from '#ui/constants/shell'
import { useShell } from '#ui/hooks/use-shell'
import { stepFocus } from '#ui/lib/focus-step'
import type { ShellNavProps } from '#ui/types/interfaces/shell'
import { useId } from 'react'

export function ShellNav({ groups, activeId, onSelect, 'aria-label': ariaLabel }: ShellNavProps) {
  const { collapsed } = useShell()
  const indicatorId = useId()

  return (
    <nav
      aria-label={ariaLabel}
      data-tab-track
      className="flex flex-col gap-5"
      onKeyDown={(event) => stepFocus(event, SHELL_NAV_FOCUS_SELECTOR)}
    >
      {groups.map((group, index) => (
        <div key={group.id}>
          {group.label && !collapsed ? (
            <p className={SHELL_NAV_LABEL_CLASS}>{group.label}</p>
          ) : null}
          {collapsed && index > 0 ? <div aria-hidden className="bg-border mx-2 mb-3 h-px" /> : null}
          <ul className="flex flex-col gap-px">
            {group.items.map((item) => (
              <li key={item.id}>
                <ShellNavItem
                  item={item}
                  active={item.id === activeId}
                  indicatorId={indicatorId}
                  onSelect={onSelect}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
