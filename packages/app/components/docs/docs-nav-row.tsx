import { DOCS_NAV_ROW_CLASS } from '@/constants/docs'
import type { DocsNavRowProps } from '@/types/interfaces/docs'
import { ArrowUpRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'

export function DocsNavRow({ item, path, onNavigate }: DocsNavRowProps) {
  const active = item.to === path
  const row = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (active) row.current?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <Link
      ref={row}
      to={item.to}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={DOCS_NAV_ROW_CLASS}
    >
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.outside ? (
        <>
          <ArrowUpRight aria-hidden className="size-3.5 shrink-0 opacity-60" />
          <span className="sr-only">{m['docs.nav.outside']()}</span>
        </>
      ) : null}
    </Link>
  )
}
