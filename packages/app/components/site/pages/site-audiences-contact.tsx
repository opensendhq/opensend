import {
  SITE_AUDIENCES_CONTACT_EMAIL,
  SITE_AUDIENCES_CONTACT_FACTS,
  SITE_AUDIENCES_CONTACT_VALUES,
  SITE_AUDIENCES_PUBLIC_TOPICS,
} from '@/constants/site-audiences'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_CONTACT_LOOKS } from '@/constants/dashboard-people-lists'
import { PropertyList } from '@repo/ui/components/property-list'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { SiteWindow } from '@/components/site/site-window'
import { m } from '@repo/messages/paraglide/messages'
import { Switch } from '@repo/ui/components/switch'
import { AddressBook } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { cn } from '@repo/ui/lib/utils'

export function SiteAudiencesContact() {
  const look = DASHBOARD_CONTACT_LOOKS()[DASHBOARD_CONTACT_STATUSES.SUBSCRIBED]

  return (
    <SiteWindow
      label={m['site.audiences.contactWindow']()}
      title={
        <>
          <AddressBook aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate font-mono text-xs">
            {SITE_AUDIENCES_CONTACT_EMAIL}
          </span>
          <Badge variant={look.badge}>{look.label}</Badge>
        </>
      }
    >
      <div className="grid gap-6 p-5">
        <PropertyList columns={2} className="gap-y-4" items={SITE_AUDIENCES_CONTACT_FACTS()} />
        <div className="grid gap-3">
          <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>
            {m['site.audiences.contactTopics']()}
          </p>
          <ul className="bg-border grid grid-cols-1 gap-px overflow-hidden rounded-lg border">
            {SITE_AUDIENCES_PUBLIC_TOPICS.map((topic) => (
              <li
                key={topic.id}
                className="bg-card flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <span className="min-w-0">
                  <span className="text-foreground block truncate text-sm font-medium">
                    {topic.name}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {topic.description}
                  </span>
                </span>
                <Switch checked={topic.on} aria-label={topic.name} />
              </li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3">
          <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground')}>
            {m['site.audiences.contactProperties']()}
          </p>
          <PropertyList columns={3} className="gap-y-3" items={SITE_AUDIENCES_CONTACT_VALUES} />
        </div>
      </div>
    </SiteWindow>
  )
}
