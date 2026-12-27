import { DOCS_NAV_PILL_ID, DOCS_NAV_ROW_CLASS } from '@/constants/docs'
import type { DocsNavRowProps } from '@/types/interfaces/docs'
import { ArrowUpRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { TabIndicator } from '@repo/ui/components/tab-indicator'
import { SHELL_NAV_INDICATOR_CLASS } from '@repo/ui/constants/shell'
import { TAB_INDICATOR_VARIANTS } from '@repo/ui/constants/ui'
import { useEffect, useRef } from 'react'
import { PageLink } from '@repo/ui/components/page-link'

export function DocsNavRow({ item, path, scope, onNavigate }: DocsNavRowProps) {
  const active = item.to === path
  const row = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (active) row.current?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <PageLink
      ref={row}
      to={item.to}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={DOCS_NAV_ROW_CLASS}
    >
      {active ? (
        <TabIndicator
          layoutId={`${scope}${DOCS_NAV_PILL_ID}`}
          variant={TAB_INDICATOR_VARIANTS.PILL}
          className={SHELL_NAV_INDICATOR_CLASS}
        />
      ) : null}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.outside ? (
        <>
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 opacity-60" />
          <span className="sr-only">{m['docs.nav.outside']()}</span>
        </>
      ) : null}
    </PageLink>
  )
}
