import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { SITE_ENGINE_DOMAIN, SITE_ENGINE_DOMAIN_RECORDS } from '@/constants/site-engine'
import { Globe } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function SiteEngineRecords() {
  return (
    <SiteWindow
      label={m['site.engine.recordsWindow']()}
      title={
        <>
          <Globe aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{SITE_ENGINE_DOMAIN}</span>
          <span className="text-muted-foreground text-xs font-normal">
            {m['site.engine.recordsCount']({ count: SITE_ENGINE_DOMAIN_RECORDS.length })}
          </span>
        </>
      }
    >
      <ul className="divide-y">
        {SITE_ENGINE_DOMAIN_RECORDS.map((record) => (
          <li
            key={`${record.type}-${record.host}`}
            className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 px-4 py-3 text-[13px] leading-5"
          >
            <span className={cn(HOMEPAGE_CODE_CHIP_CLASS, 'self-start justify-self-start')}>
              {record.type}
            </span>
            <span className="grid min-w-0 gap-1">
              <span className="flex min-w-0 flex-wrap gap-x-3 font-mono text-xs leading-5">
                <span className="text-foreground">{record.host}</span>
                <span className="text-muted-foreground min-w-0 break-all">{record.value}</span>
              </span>
              <span className="text-muted-foreground">{record.line}</span>
            </span>
          </li>
        ))}
      </ul>
    </SiteWindow>
  )
}
