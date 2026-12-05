import { SiteWindow } from '@/components/site/site-window'
import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import {
  SITE_API_KEYS_TOOLS_CALL,
  siteApiKeysToolTotal,
  siteApiKeysTools,
} from '@/constants/site-api-keys'
import { Robot } from '@phosphor-icons/react'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'

export function SiteApiKeysTools() {
  const tools = siteApiKeysTools(DASHBOARD_KEY_ACCESS.SENDING)

  return (
    <SiteWindow
      label={m['site.apiKeys.toolsWindow']()}
      className="text-foreground shadow-overlay"
      title={
        <>
          <Robot aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.apiKeys.toolsTitle']()}</span>
          <span className="text-muted-foreground font-mono text-xs font-normal">
            {SITE_API_KEYS_TOOLS_CALL}
          </span>
        </>
      }
    >
      <ul className="flex flex-wrap gap-1.5 p-5">
        {tools.map((tool) => (
          <li key={tool} className="flex">
            <code className={HOMEPAGE_CODE_CHIP_CLASS}>{tool}</code>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground border-t px-5 py-2.5 text-xs tabular-nums">
        {m['site.apiKeys.toolsCount']({ count: tools.length, total: siteApiKeysToolTotal() })}
      </p>
    </SiteWindow>
  )
}
