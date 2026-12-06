import { HOMEPAGE_PROMPT_BUTTON_CLASS } from '@/constants/homepage-agents'
import { HOMEPAGE_INSTALL_HOSTS } from '@/constants/homepage-hosts'
import type { HomepageHostLinksProps } from '@/types/interfaces/homepage'
import { HardDrives } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { Hint } from '@repo/ui/components/hint'
import { TOOLTIP_LOOKS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function HomepageHostLinks({ className }: HomepageHostLinksProps) {
  return (
    <div className={cn('flex w-fit max-w-full flex-wrap items-center gap-2', className)}>
      <p className="text-muted-foreground mr-1 text-[13.5px] leading-5">
        {m['homepage.hero.hostOr']()}
      </p>
      {HOMEPAGE_INSTALL_HOSTS.map((host) => (
        <Hint
          key={host.id}
          label={host.name}
          variant={TOOLTIP_LOOKS.EDGE}
          className="w-auto px-3 py-2"
        >
          <Link
            to={APP_PATHS.SELF_HOST}
            aria-label={m['homepage.hero.hostOpen']({ host: host.name })}
            className={HOMEPAGE_PROMPT_BUTTON_CLASS}
          >
            <LanguageMark language={host.id} className="size-[18px]" />
          </Link>
        </Hint>
      ))}
      <Hint
        label={m['homepage.hero.hostOwn']()}
        variant={TOOLTIP_LOOKS.EDGE}
        className="w-auto px-3 py-2"
      >
        <Link
          to={APP_PATHS.SELF_HOST}
          aria-label={m['homepage.hero.hostOwn']()}
          className={HOMEPAGE_PROMPT_BUTTON_CLASS}
        >
          <HardDrives aria-hidden className="text-foreground size-[18px]" />
        </Link>
      </Hint>
    </div>
  )
}
