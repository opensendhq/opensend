import { SiteWindow } from '@/components/site/site-window'
import { DASHBOARD_RECORDS } from '@/constants/dashboard'
import { DASHBOARD_DOMAIN_LOOKS } from '@/constants/dashboard-live'
import { HOMEPAGE_CONSOLE_DOMAIN } from '@/constants/homepage-console'
import {
  SITE_DOMAINS_RECORD_COLUMNS,
  SITE_DOMAINS_VERIFY_PATH,
  SITE_DOMAINS_VERIFY_STEP_MS,
  siteDomainsFound,
  siteDomainsRecords,
  siteDomainsVerifySteps,
} from '@/constants/site-domains'
import {
  SITE_OPERATIONS_FLUSH_TABLE_CLASS,
  SITE_OPERATIONS_HERO_WINDOW_CLASS,
} from '@/constants/site-operations'
import { Globe } from '@phosphor-icons/react'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { PixelLoader } from '@repo/ui/components/pixel-loader'
import { Badge } from '@repo/ui/components/badge'
import { DataTable } from '@repo/ui/components/data-table'
import { MethodTag } from '@repo/ui/components/method-tag'
import { HTTP_METHODS } from '@repo/ui/constants/docs'
import { useAliveValue } from '@repo/ui/hooks/use-alive-value'
import { useCycle } from '@repo/ui/hooks/use-cycle'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'
import { useMemo, useRef } from 'react'

export function SiteDomainsVerify() {
  const siteDomainsRecordColumns = useMemo(() => SITE_DOMAINS_RECORD_COLUMNS(), [])
  const figure = useRef<HTMLDivElement>(null)
  const alive = useAliveValue(figure)
  const still = useStillMotion()
  const steps = siteDomainsVerifySteps()
  const turn = useCycle(steps, SITE_DOMAINS_VERIFY_STEP_MS, alive)
  const found = siteDomainsFound(still ? steps - 1 : turn)
  const verified = found === DASHBOARD_RECORDS().length
  const look =
    DASHBOARD_DOMAIN_LOOKS()[
      verified ? DASHBOARD_DOMAIN_STATUSES.VERIFIED : DASHBOARD_DOMAIN_STATUSES.PENDING
    ]

  return (
    <div ref={figure} className="min-w-0">
      <SiteWindow
        label={m['site.domains.verifyWindow']()}
        className={SITE_OPERATIONS_HERO_WINDOW_CLASS}
        title={
          <>
            <Globe aria-hidden className="text-muted-foreground size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{HOMEPAGE_CONSOLE_DOMAIN}</span>
            <Badge variant={look.badge}>{look.label}</Badge>
          </>
        }
      >
        <DataTable
          items={siteDomainsRecords(found)}
          columns={siteDomainsRecordColumns}
          itemKey={(row) => row.id}
          empty={{ title: m['homepage.console.domainsEmpty']() }}
          className={SITE_OPERATIONS_FLUSH_TABLE_CLASS}
        />
        <div className="flex min-h-11 items-center gap-3 border-t px-4 py-2 text-xs">
          <MethodTag method={HTTP_METHODS.POST} size="bar" />
          <span className="text-muted-foreground min-w-0 flex-1 truncate font-mono">
            {SITE_DOMAINS_VERIFY_PATH}
          </span>
          {verified ? null : (
            <PixelLoader className="text-muted-foreground size-3" />
          )}
          <span className="text-foreground shrink-0 tabular-nums">
            <AnimatedNumber
              value={m['site.domains.verifyFound']({ found, total: DASHBOARD_RECORDS().length })}
            />
          </span>
        </div>
      </SiteWindow>
    </div>
  )
}
