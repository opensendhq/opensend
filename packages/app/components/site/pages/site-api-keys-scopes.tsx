import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import {
  SITE_API_KEYS_ACCESS_TABS,
  SITE_API_KEYS_SCOPE_HEAD,
  siteApiKeysScopeRows,
} from '@/constants/site-api-keys'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import type { DashboardKeyAccessLevel } from '@repo/api/types/types/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { FigureTabs } from '@repo/ui/components/figure-tabs'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { useState } from 'react'

export function SiteApiKeysScopes() {
  const [access, setAccess] = useState<DashboardKeyAccessLevel>(DASHBOARD_KEY_ACCESS.SENDING)
  const rows = siteApiKeysScopeRows(access)

  return (
    <div className="grid min-w-0 gap-4">
      <div className="bg-card rounded-surface shadow-raised overflow-hidden border">
        <FigureTabs
          items={SITE_API_KEYS_ACCESS_TABS()}
          value={access}
          onValueChange={setAccess}
          aria-label={m['site.apiKeys.accessTabs']()}
        />
      </div>
      <ResponsiveTable
        label={m['site.apiKeys.scopesLabel']()}
        head={SITE_API_KEYS_SCOPE_HEAD()}
        rows={rows}
        cell={(value, column) =>
          column === 0 ? <code className={HOMEPAGE_CODE_CHIP_CLASS}>{value}</code> : value
        }
      />
      <p className="text-muted-foreground text-xs tabular-nums">
        <AnimatedNumber
          value={m['site.apiKeys.scopesCount']({
            count: rows.length,
            total: DOCS_INDEX.scopes.length,
          })}
        />
      </p>
    </div>
  )
}
