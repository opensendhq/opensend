import { DOCS_NAV_LINE_CLASS, DOCS_TOC_LINE_ID, DOCS_TOC_LINK_CLASS } from '@/constants/docs'
import { useDocsSpy } from '@/hooks/use-docs-spy'
import { docsHashOf } from '@/lib/docs-blocks'
import type { DocsTocNavProps } from '@/types/interfaces/docs'
import { ListDashes } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { TabIndicator } from '@repo/ui/components/tab-indicator'
import { TAB_INDICATOR_VARIANTS } from '@repo/ui/constants/ui'
import { LayoutGroup } from 'motion/react'
import { useId } from 'react'

export function DocsTocNav({ anchors, className }: DocsTocNavProps) {
  const active = useDocsSpy(anchors.map((anchor) => anchor.id))
  const scope = useId()

  return (
    <LayoutGroup id={scope}>
      <nav aria-label={m['docs.toc.title']()} className={className}>
        <p className="text-foreground flex items-center gap-2 text-[13px] font-medium">
          <ListDashes aria-hidden className="size-4" />
          {m['docs.toc.title']()}
        </p>
        <ul className="mt-3 border-l">
          {anchors.map((anchor) => (
            <li key={anchor.id}>
              <a
                href={docsHashOf(anchor.id)}
                aria-current={anchor.id === active ? 'location' : undefined}
                className={DOCS_TOC_LINK_CLASS}
              >
                {anchor.id === active ? (
                  <TabIndicator
                    layoutId={DOCS_TOC_LINE_ID}
                    variant={TAB_INDICATOR_VARIANTS.MARKER}
                    className={DOCS_NAV_LINE_CLASS}
                  />
                ) : null}
                {anchor.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </LayoutGroup>
  )
}
