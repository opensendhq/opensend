import { HomepageProviderMark } from '@/components/homepage/homepage-provider-mark'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_PROVIDER_ENTRIES, HOMEPAGE_PROVIDER_ORDER } from '@/constants/homepage'
import {
  HOMEPAGE_INSTALL_HOSTS,
  HOMEPAGE_WORKS_ON_CELL_CLASS,
  HOMEPAGE_WORKS_ON_CHIP_CLASS,
  HOMEPAGE_WORKS_ON_HOSTS_CLASS,
} from '@/constants/homepage-hosts'
import { HardDrives } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { DOT_GROUND_CLASS, STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageWorksOn() {
  return (
    <HomepageSection className="bg-border grid grid-cols-2 gap-px lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
      <p
        className={cn(
          STRIP_LABEL_CLASS,
          'bg-background text-muted-foreground col-span-2 flex items-center whitespace-nowrap px-6 py-5 sm:px-10 lg:col-span-1 lg:pl-16 lg:pr-12',
        )}
      >
        {m['homepage.hero.worksOn']()}
      </p>
      {HOMEPAGE_PROVIDER_ORDER.map((id) => {
        const provider = HOMEPAGE_PROVIDER_ENTRIES[id]

        return (
          <Link key={id} to={provider.to} className={HOMEPAGE_WORKS_ON_CELL_CLASS}>
            <HomepageProviderMark provider={provider} className="size-5" />
            {provider.label()}
          </Link>
        )
      })}
      <Link to={APP_PATHS.SELF_HOST} className={HOMEPAGE_WORKS_ON_CELL_CLASS}>
        <HardDrives aria-hidden className="size-5 shrink-0" />
        {m['homepage.hero.worksOnServer']()}
      </Link>
      <div className="bg-background col-span-full">
        <Link
          to={APP_PATHS.SELF_HOST}
          className={cn(DOT_GROUND_CLASS, HOMEPAGE_WORKS_ON_HOSTS_CLASS)}
        >
          <span className="flex items-center gap-2.5">
            <span className={cn(STRIP_LABEL_CLASS, 'whitespace-nowrap')}>
              {m['homepage.hero.oneClick']()}
            </span>
            <Badge variant={TIMELINE_TONES.NEUTRAL}>{m['homepage.menu.soon']()}</Badge>
          </span>
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
            {HOMEPAGE_INSTALL_HOSTS.map((host) => (
              <span key={host.id} className={HOMEPAGE_WORKS_ON_CHIP_CLASS}>
                <LanguageMark language={host.id} className="size-3.5" />
                {host.name}
              </span>
            ))}
            <span className="text-[13px] leading-5">{m['homepage.hero.oneClickMore']()}</span>
          </span>
        </Link>
      </div>
    </HomepageSection>
  )
}
