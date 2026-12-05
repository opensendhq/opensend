import { SiteWindow } from '@/components/site/site-window'
import {
  SITE_CHANGELOG_ENTRIES,
  siteChangelogCount,
  siteChangelogLatest,
} from '@/constants/site-changelog'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { Timeline } from '@repo/ui/components/timeline'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'

export function SiteChangelogLatest() {
  return (
    <SiteWindow
      label={m['site.changelog.latestWindow']()}
      className="shadow-overlay"
      title={
        <>
          <ClockCounterClockwise aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{m['site.changelog.latestTitle']()}</span>
          <Badge variant={TIMELINE_TONES.NEUTRAL}>
            {siteChangelogCount(SITE_CHANGELOG_ENTRIES.length)}
          </Badge>
        </>
      }
    >
      <div className="p-5">
        <Timeline items={siteChangelogLatest()} />
      </div>
    </SiteWindow>
  )
}
