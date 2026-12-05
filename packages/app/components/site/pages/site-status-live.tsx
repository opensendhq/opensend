import { SiteStatusChecks } from '@/components/site/pages/site-status-checks'
import { SiteCard } from '@/components/site/site-card'
import { SITE_STATUS_LOOKS, siteStatusFacts } from '@/constants/site-status'
import { useSiteStatus } from '@/hooks/use-site-status'
import { ArrowsClockwise, Pulse } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'
import { StatusDot } from '@repo/ui/components/status-dot'
import { useStillMotion } from '@repo/ui/hooks/use-still-motion'

export function SiteStatusLive() {
  const status = useSiteStatus()
  const still = useStillMotion()
  const base = SITE_STATUS_LOOKS[status.state]
  const look = { ...base, pulse: base.pulse && !still }
  const answered = status.checks.filter((check) => check.ok).length

  return (
    <SiteCard icon={Pulse} title={m['site.status.liveTitle']()} className="shadow-overlay">
      <div className="grid gap-6">
        <p aria-live="polite" className="flex items-center gap-4">
          <StatusDot status={look} className="mx-1.5 scale-[2]" />
          <span className="text-foreground text-[26px] font-medium leading-8 tracking-[-0.03em]">
            {look.label()}
          </span>
        </p>
        <PropertyList columns={2} className="gap-y-4" items={siteStatusFacts(status.last)} />
        <SiteStatusChecks checks={status.checks} checking={status.checking} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="outline" onClick={status.check}>
            <ArrowsClockwise />
            {m['site.status.again']()}
          </Button>
          <p className="text-muted-foreground text-xs tabular-nums">
            {status.checks.length
              ? m['site.status.checksCount']({ count: answered, total: status.checks.length })
              : m['site.status.checksNone']()}
          </p>
        </div>
      </div>
    </SiteCard>
  )
}
