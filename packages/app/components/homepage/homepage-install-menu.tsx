import { HomepageInstallWays } from '@/components/homepage/homepage-install-ways'
import { HOMEPAGE_INSTALL_MENU_CLASS } from '@/constants/homepage-install'
import type { HomepageInstallMenuProps } from '@/types/interfaces/homepage-install'
import { m } from '@repo/messages/paraglide/messages'
import { PopoverContent } from '@repo/ui/components/popover'
import { EDGE_MENU_STAMP_LABEL_CLASS, EDGE_MENU_STAMP_ROW_CLASS } from '@repo/ui/constants/tones'
import { POPOVER_ALIGNS, POPOVER_SURFACES } from '@repo/ui/constants/ui'
import { useMenuBelow } from '@repo/ui/hooks/use-menu-below'
import { cn } from '@repo/ui/lib/utils'
import { useId } from 'react'

export function HomepageInstallMenu({ button, tone }: HomepageInstallMenuProps) {
  const title = useId()
  const below = useMenuBelow<HTMLDivElement>(button)

  return (
    <PopoverContent
      {...below}
      surface={POPOVER_SURFACES.EDGE}
      align={POPOVER_ALIGNS.START}
      aria-labelledby={title}
      data-tone={tone}
      className={HOMEPAGE_INSTALL_MENU_CLASS}
    >
      <p id={title} className={cn(EDGE_MENU_STAMP_ROW_CLASS, EDGE_MENU_STAMP_LABEL_CLASS)}>
        {m['homepage.install.title']()}
      </p>
      <HomepageInstallWays />
    </PopoverContent>
  )
}
