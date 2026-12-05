import { SiteCard } from '@/components/site/site-card'
import { siteSelfHostServiceList } from '@/constants/site-self-host'
import type { SiteSelfHostServicesProps } from '@/types/interfaces/site-self-host'
import { HardDrives } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { StatusDot } from '@repo/ui/components/status-dot'

export function SiteSelfHostServices({ linked = false, className }: SiteSelfHostServicesProps) {
  return (
    <SiteCard icon={HardDrives} title={m['site.selfHost.servicesTitle']()} className={className}>
      <ul className="-my-3 divide-y">
        {siteSelfHostServiceList(linked).map((service) => (
          <li key={service.id} className="flex min-w-0 items-center gap-3 py-3">
            <StatusDot status={service.status} />
            <span className="text-foreground min-w-0 truncate text-sm font-medium">
              {service.label}
            </span>
            <span className="text-muted-foreground ml-auto shrink-0 text-sm">
              {service.status.label()}
            </span>
          </li>
        ))}
      </ul>
    </SiteCard>
  )
}
