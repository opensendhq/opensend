import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import type { SiteBuiltForId } from '@/types/types/site-built-for'
import type { Icon } from '@phosphor-icons/react'

export interface SiteBuiltForIds {
  DEVELOPERS: 'developers'
  AGENTS: 'agents'
  MARKETING: 'marketing'
  TRANSACTIONAL: 'transactional'
}

export interface SiteBuiltForLink extends HomepageSiteLink {
  id: SiteBuiltForId
  icon: Icon
  to: string
}

export interface SiteBuiltForProps {
  current: SiteBuiltForId
}

export interface SiteDevelopersStepIds {
  KEY: 'key'
  DOMAIN: 'domain'
  REPEAT: 'repeat'
  ERRORS: 'errors'
}
