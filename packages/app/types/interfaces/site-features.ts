import type { HomepageSiteGroup, HomepageSiteLink } from '@/types/interfaces/homepage'

export interface SiteFeaturesCardProps {
  link: HomepageSiteLink
  className?: string
}

export interface SiteFeaturesGroupProps {
  group: HomepageSiteGroup
}
