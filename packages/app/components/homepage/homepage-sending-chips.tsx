import { HOMEPAGE_SENDING_CHIP_CLASS } from '@/constants/homepage-hosting'
import { SITE_SENDING_WAYS, siteSendingWayOut } from '@/constants/site-sending'
import type { HomepageSendingChipsProps } from '@/types/interfaces/homepage'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '@repo/ui/components/page-link'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageSendingChips({ className }: HomepageSendingChipsProps) {
  return (
    <div className={className}>
      <p className={cn(STRIP_LABEL_CLASS, 'opacity-80')}>{m['homepage.selfHost.sendWith']()}</p>
      <ul className="mt-3.5 flex flex-wrap gap-2">
        {SITE_SENDING_WAYS.filter(siteSendingWayOut).map(({ id, name, icon: Mark, to }) => (
          <li key={id}>
            <PageLink to={to ?? APP_PATHS.SELF_HOST} className={HOMEPAGE_SENDING_CHIP_CLASS}>
              <Mark className="size-4 shrink-0" />
              {name()}
            </PageLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
