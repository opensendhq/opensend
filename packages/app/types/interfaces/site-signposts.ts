import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import type { Icon } from '@phosphor-icons/react'

export interface SiteSignpost extends HomepageSiteLink {
  icon: Icon
  label: () => string
  action: () => string
}

export interface SiteSignpostsProps {
  posts: SiteSignpost[]
  className?: string
}
