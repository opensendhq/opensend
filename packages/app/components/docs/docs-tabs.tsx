import {
  DOCS_TAB_CLASS,
  DOCS_TAB_INLINE_CLASS,
  DOCS_TAB_STACKED_CLASS,
  DOCS_TABS_INLINE_CLASS,
  DOCS_TABS_STACKED_CLASS,
} from '@/constants/docs'
import { DOCS_NAV } from '@/constants/docs-nav'
import type { DocsTabsProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function DocsTabs({ active, onNavigate, stacked }: DocsTabsProps) {
  return (
    <nav
      aria-label={m['docs.tabs.label']()}
      className={stacked ? DOCS_TABS_STACKED_CLASS : DOCS_TABS_INLINE_CLASS}
    >
      {DOCS_NAV.map((tab) => (
        <Link
          key={tab.id}
          to={tab.to}
          aria-current={tab.id === active ? 'true' : undefined}
          onClick={onNavigate}
          className={cn(DOCS_TAB_CLASS, stacked ? DOCS_TAB_STACKED_CLASS : DOCS_TAB_INLINE_CLASS)}
        >
          <tab.icon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{tab.label()}</span>
        </Link>
      ))}
    </nav>
  )
}
