import { DOCS_INDEX } from '@/constants/docs-index.generated'
import {
  SITE_SECURITY_TABS_CLASS,
  SITE_SECURITY_VIEW_ITEMS,
  SITE_SECURITY_VIEWS,
  siteSecurityAll,
  siteSecurityColumns,
  siteSecurityScopes,
} from '@/constants/site-security'
import type { SiteSecurityView } from '@/types/types/site-security'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { DataTable } from '@repo/ui/components/data-table'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { useState } from 'react'

export function SiteSecurityScopes() {
  const [view, setView] = useState<SiteSecurityView>(SITE_SECURITY_VIEWS.CHANGES)
  const scopes = siteSecurityScopes(view)

  return (
    <div className="grid min-w-0 gap-4">
      <div className={SITE_SECURITY_TABS_CLASS}>
        <FigureTabs
          items={SITE_SECURITY_VIEW_ITEMS()}
          value={view}
          onValueChange={setView}
          aria-label={m['site.security.viewsLabel']()}
        />
      </div>
      <DataTable
        gridded
        items={scopes}
        columns={siteSecurityColumns()}
        itemKey={(scope) => scope.id}
        empty={{ title: m['site.security.scopesTable']() }}
      />
      <p className="text-muted-foreground text-xs tabular-nums">
        <AnimatedNumber
          value={m['site.security.scopesCount']({
            count: scopes.length,
            total: DOCS_INDEX.scopes.length,
          })}
        />{' '}
        {m['site.security.scopesAll']({
          holders: siteSecurityAll(),
          total: DOCS_INDEX.scopes.length,
        })}
      </p>
    </div>
  )
}
