import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function SiteDomainsTracking() {
  const [opens, setOpens] = useState(true)
  const [clicks, setClicks] = useState(false)

  return (
    <div className="grid min-w-0 gap-3">
      <SettingsSection className="shadow-raised mb-0 rounded-xl">
        <SettingsRow
          label={m['site.domains.openLabel']()}
          hint={m['site.domains.openHint']()}
          action={
            <Switch
              checked={opens}
              onCheckedChange={setOpens}
              aria-label={m['site.domains.openLabel']()}
            />
          }
        />
        <SettingsRow
          label={m['site.domains.clickLabel']()}
          hint={m['site.domains.clickHint']()}
          action={
            <Switch
              checked={clicks}
              onCheckedChange={setClicks}
              aria-label={m['site.domains.clickLabel']()}
            />
          }
        />
      </SettingsSection>
      <div className="bg-card rounded-surface flex min-h-11 flex-wrap items-center gap-1.5 border px-4 py-2">
        <p className="text-muted-foreground mr-1 text-xs">{m['site.domains.eventsLabel']()}</p>
        <code className={cn(HOMEPAGE_CODE_CHIP_CLASS, opens ? null : 'line-through opacity-40')}>
          {DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED}
        </code>
        <code className={cn(HOMEPAGE_CODE_CHIP_CLASS, clicks ? null : 'line-through opacity-40')}>
          {DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED}
        </code>
      </div>
    </div>
  )
}
