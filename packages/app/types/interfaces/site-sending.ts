import type { HomepageIcon } from '@/types/types/homepage'
import type { SiteSendingWayId } from '@/types/types/site-sending'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export interface SiteSendingWayIds {
  ENGINE: 'engine'
  PLATFORM: 'platform'
  OPENEMAIL: 'openemail'
  CLOUDFLARE: 'cloudflare'
  AMAZON_SES: 'amazon-ses'
}

export interface SiteSendingWay {
  id: SiteSendingWayId
  name: () => string
  title: () => string
  line: () => string
  lede: () => string
  menuLine: () => string
  icon: HomepageIcon
  since: string
  tone: FeatureTone
  to?: string
  setup?: string
  setupLede: () => string
  link?: () => string
}

export interface SiteService {
  name: string
  since: string
}

export interface SiteSendingWaysProps {
  ways?: SiteSendingWay[]
}

export interface SiteSettingValuesProps {
  icon: HomepageIcon
  items: PropertyListItem[]
}
