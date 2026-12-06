import {
  DOCS_TAB_CLASS,
  DOCS_TAB_INLINE_CLASS,
  DOCS_TAB_LINE_CLASS,
  DOCS_TAB_LINE_ID,
  DOCS_TAB_STACKED_CLASS,
  DOCS_TABS_INLINE_CLASS,
  DOCS_TABS_STACKED_CLASS,
} from '@/constants/docs'
import { TabIndicator } from '@repo/ui/components/tab-indicator'
import { SHELL_NAV_ICON_CLASS } from '@repo/ui/constants/shell'
import { TAB_INDICATOR_VARIANTS } from '@repo/ui/constants/ui'
import type { DocsTabsProps } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'
import { DOCS_NAV } from '@/constants/docs-nav'
import { LayoutGroup } from 'motion/react'
import { cn } from '@repo/ui/lib/utils'
import { PageLink } from '@repo/ui/components/page-link'
import { useId } from 'react'

export function DocsTabs({ active, onNavigate, stacked }: DocsTabsProps) {
  const scope = useId()

  return (
    <LayoutGroup id={scope}>
      <nav
        aria-label={m['docs.tabs.label']()}
        className={stacked ? DOCS_TABS_STACKED_CLASS : DOCS_TABS_INLINE_CLASS}
      >
        {DOCS_NAV.map((tab) => (
          <PageLink
            key={tab.id}
            to={tab.to}
            aria-current={tab.id === active ? 'true' : undefined}
            onClick={onNavigate}
            className={cn(
              DOCS_TAB_CLASS,
              'group/nav',
              stacked ? DOCS_TAB_STACKED_CLASS : DOCS_TAB_INLINE_CLASS,
            )}
          >
            <tab.icon aria-hidden className={SHELL_NAV_ICON_CLASS} />
            <span className="truncate">{tab.label()}</span>
            {tab.id === active && !stacked ? (
              <TabIndicator
                layoutId={DOCS_TAB_LINE_ID}
                variant={TAB_INDICATOR_VARIANTS.UNDERLINE}
                className={DOCS_TAB_LINE_CLASS}
              />
            ) : null}
          </PageLink>
        ))}
      </nav>
    </LayoutGroup>
  )
}
