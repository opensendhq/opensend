import {
  DOCS_NAV_CAPTION_CLASS,
  DOCS_NAV_LINE_CLASS,
  DOCS_NAV_LINE_ID,
  DOCS_NAV_PILL_ID,
  DOCS_NAV_ROW_CLASS,
  DOCS_NAV_SUB_ROW_CLASS,
} from '@/constants/docs'
import type { DocsNavBranchProps } from '@/types/interfaces/docs'
import { CaretRight } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { MethodTag } from '@repo/ui/components/method-tag'
import { TabIndicator } from '@repo/ui/components/tab-indicator'
import { BRAND_MARK_CLASS } from '@repo/ui/constants/docs'
import { SHELL_NAV_INDICATOR_CLASS } from '@repo/ui/constants/shell'
import { TAB_INDICATOR_VARIANTS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { useEffect, useRef, useState } from 'react'
import { PageLink } from '@repo/ui/components/page-link'

export function DocsNavBranch({ item, path, scope, onNavigate }: DocsNavBranchProps) {
  const children = item.items ?? []
  const within = item.to === path || children.some((child) => child.to === path)
  const [open, setOpen] = useState(within)
  const [entered, setEntered] = useState(within)
  const current = useRef<HTMLAnchorElement>(null)

  if (within !== entered) {
    setEntered(within)
    if (within) setOpen(true)
  }

  useEffect(() => {
    if (within) current.current?.scrollIntoView({ block: 'nearest' })
  }, [within, path])

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="relative flex items-center">
        <PageLink
          ref={item.to === path ? current : undefined}
          to={item.to}
          aria-current={item.to === path ? 'page' : undefined}
          onClick={() => {
            setOpen(true)
            onNavigate?.()
          }}
          className={cn(DOCS_NAV_ROW_CLASS, 'pr-9')}
        >
          {item.to === path ? (
            <TabIndicator
              layoutId={`${scope}${DOCS_NAV_PILL_ID}`}
              variant={TAB_INDICATOR_VARIANTS.PILL}
              className={SHELL_NAV_INDICATOR_CLASS}
            />
          ) : null}
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
        </PageLink>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            aria-label={
              open
                ? m['docs.nav.collapse']({ name: item.label })
                : m['docs.nav.expand']({ name: item.label })
            }
            className="text-muted-foreground hover:bg-gray-a3 hover:text-foreground focus-visible:ring-ring absolute right-1 flex size-6 cursor-pointer items-center justify-center rounded outline-none focus-visible:ring-2"
          >
            <CaretRight
              aria-hidden
              className={cn('size-3 transition-transform duration-150', open && 'rotate-90')}
            />
          </button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent>
        <ul className="mt-0.5 mb-2 ml-[15px] border-l">
          {children.map((child) => (
            <li key={child.to}>
              {child.caption ? (
                <p className={DOCS_NAV_CAPTION_CLASS}>{child.caption()}</p>
              ) : null}
              <PageLink
                ref={child.to === path ? current : undefined}
                to={child.to}
                aria-current={child.to === path ? 'page' : undefined}
                onClick={onNavigate}
                className={DOCS_NAV_SUB_ROW_CLASS}
              >
                {child.to === path ? (
                  <TabIndicator
                    layoutId={`${scope}${DOCS_NAV_LINE_ID}`}
                    variant={TAB_INDICATOR_VARIANTS.MARKER}
                    className={DOCS_NAV_LINE_CLASS}
                  />
                ) : null}
                {child.mark ? <LanguageMark language={child.mark} /> : null}
                {child.icon ? <child.icon className={BRAND_MARK_CLASS} /> : null}
                <span className="min-w-0 flex-1 truncate">{child.label}</span>
                {child.verb ? <MethodTag method={child.verb} /> : null}
              </PageLink>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
