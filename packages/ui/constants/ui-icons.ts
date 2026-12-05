import { DiscordLogo, GithubLogo, LinkedinLogo, XLogo } from '@phosphor-icons/react'
import type { SocialPlatform } from '#ui/types/types/ui'
import type { Icon } from '@phosphor-icons/react'
import { SOCIAL_PLATFORMS } from '#ui/constants/ui'

export const SOCIAL_PLATFORM_ICONS: Record<SocialPlatform, Icon> = {
  [SOCIAL_PLATFORMS.GITHUB]: GithubLogo,
  [SOCIAL_PLATFORMS.TWITTER]: XLogo,
  [SOCIAL_PLATFORMS.DISCORD]: DiscordLogo,
  [SOCIAL_PLATFORMS.LINKEDIN]: LinkedinLogo,
}
