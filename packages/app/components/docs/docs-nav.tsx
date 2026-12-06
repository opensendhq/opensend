import { DocsNavBranch } from '@/components/docs/docs-nav-branch'
import { DocsNavRow } from '@/components/docs/docs-nav-row'
import type { DocsNavProps } from '@/types/interfaces/docs'
import { DOCS_GROUP_LABEL_CLASS } from '@/constants/docs'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import { useLocation } from 'react-router'
import { LayoutGroup } from 'motion/react'
import { useId } from 'react'

export function DocsNav({ tab, onNavigate }: DocsNavProps) {
  const { pathname } = useLocation()
  const path = canonicalPath(pathname)
  const scope = useId()

  return (
    <LayoutGroup id={scope}>
      <nav aria-label={tab.label()} className="grid grid-cols-1 gap-6">
        {tab.groups.map((group) => (
          <div key={group.id}>
            <p className={DOCS_GROUP_LABEL_CLASS}>{group.label()}</p>
            <ul className="grid grid-cols-1 gap-px">
              {group.items.map((item) => (
                <li key={item.to} className="min-w-0">
                  {item.items ? (
                    <DocsNavBranch item={item} path={path} onNavigate={onNavigate} />
                  ) : (
                    <DocsNavRow item={item} path={path} onNavigate={onNavigate} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </LayoutGroup>
  )
}
