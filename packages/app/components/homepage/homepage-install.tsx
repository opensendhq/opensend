import { HomepageInstallMenu } from '@/components/homepage/homepage-install-menu'
import { HomepageMarkTicker } from '@/components/homepage/homepage-mark-ticker'
import { HOMEPAGE_INSTALL_MARKS, HOMEPAGE_INSTALL_TILE_CLASS } from '@/constants/homepage-install'
import type { HomepageInstallProps } from '@/types/interfaces/homepage-install'
import { CaretDown, HardDrives } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { Popover, PopoverTrigger } from '@repo/ui/components/popover'
import { cn } from '@repo/ui/lib/utils'
import { useRef } from 'react'

export function HomepageInstall({ tone, className }: HomepageInstallProps) {
  const button = useRef<HTMLButtonElement>(null)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          ref={button}
          type="button"
          variant="outline"
          size="lg"
          className={cn('group/install shrink-0 gap-4 pl-5 pr-3.5', className)}
        >
          <span className="flex items-center gap-2">
            <HardDrives />
            {m['homepage.menu.selfHost']()}
          </span>
          <span className="flex items-center gap-2.5">
            <HomepageMarkTicker
              marks={HOMEPAGE_INSTALL_MARKS}
              tileClassName={HOMEPAGE_INSTALL_TILE_CLASS}
            />
            <CaretDown className="transition-hover group-data-[state=open]/install:rotate-180 motion-safe:group-hover/install:translate-y-0.5" />
          </span>
        </Button>
      </PopoverTrigger>
      <HomepageInstallMenu button={button} tone={tone} />
    </Popover>
  )
}
