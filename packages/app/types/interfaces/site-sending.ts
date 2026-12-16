import type { HomepageIcon } from '@/types/types/homepage'
import type { SiteSendingWayId } from '@/types/types/site-sending'

export interface SiteSendingWayIds {
  PLATFORM: 'platform'
  ENGINE: 'engine'
  OPENEMAIL: 'openemail'
  CLOUDFLARE: 'cloudflare'
}

export interface SiteSendingWay {
  id: SiteSendingWayId
  name: () => string
  title: () => string
  line: () => string
  lede: () => string
  icon: HomepageIcon
  since?: string
  to?: string
}

export interface SiteSendingWaysProps {
  ways?: SiteSendingWay[]
}

export interface SiteSettingValue {
  id: string
  label: () => string
  name: string
}

export interface SiteSettingValuesProps {
  values: SiteSettingValue[]
}
