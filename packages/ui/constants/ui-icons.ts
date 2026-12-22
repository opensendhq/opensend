import { BRAND_ICONS } from '#ui/constants/brand-icons'
import type { SocialPlatform } from '#ui/types/types/ui'
import type { Icon } from '@phosphor-icons/react'
import { SOCIAL_PLATFORMS } from '#ui/constants/ui'

export const SOCIAL_PLATFORM_ICONS: Record<SocialPlatform, Icon> = {
  [SOCIAL_PLATFORMS.GITHUB]: BRAND_ICONS.GITHUB,
  [SOCIAL_PLATFORMS.TWITTER]: BRAND_ICONS.X,
  [SOCIAL_PLATFORMS.LINKEDIN]: BRAND_ICONS.LINKEDIN,
}
