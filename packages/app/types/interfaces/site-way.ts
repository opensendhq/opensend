import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteHeroTag, SiteStep } from '@/types/interfaces/site'
import type { HomepageIcon } from '@/types/types/homepage'
import type { SiteSendingWayId } from '@/types/types/site-sending'
import type { SiteWayFeature, SiteWayStepId } from '@/types/types/site-way'
import type { Icon } from '@phosphor-icons/react'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { ComponentType } from 'react'

export interface SiteWayStepIds {
  SENT: 'sent'
  REASON: 'reason'
  RECEIVED: 'received'
  STOPPED: 'stopped'
  BROADCAST: 'broadcast'
}

export interface SiteWayPartIds {
  DELIVERY: 'delivery'
  RECORDS: 'records'
  EVENTS: 'events'
  RECEIVING: 'receiving'
  TRACKING: 'tracking'
  SCHEDULED: 'scheduled'
  SUPPRESSIONS: 'suppressions'
  ADDRESS: 'address'
}

export interface SiteWayFeatures {
  EMAIL_API: 'email-api'
  TEMPLATES: 'templates'
  INBOXES: 'inboxes'
  WEBHOOKS: 'webhooks'
  BROADCASTS: 'broadcasts'
  AUDIENCES: 'audiences'
  AUTOMATIONS: 'automations'
  DOMAINS: 'domains'
  METRICS: 'metrics'
  LOGS: 'logs'
}

export interface SiteWayStepHead {
  icon: Icon
  title: () => string
  figure: ComponentType
}

export interface SiteWayPartHead {
  icon: Icon
  title: () => string
}

export interface SiteWayGlanceValues {
  sends: () => string
  receives: () => string
  records: () => string
  tracking: () => string
  needs: () => string
  bill: () => string
}

export interface SiteWayRow {
  id: string
  label: () => string
  value: () => string
}

export interface SiteWayHead {
  lead: () => string
  rest: () => string
}

export interface SiteWayStep extends SiteStep {
  figure: ComponentType
}

export interface SiteWaySource {
  line: () => string
  link: () => string
  url: string
}

export interface SiteWayPage {
  id: SiteSendingWayId
  mark?: HomepageIcon
  tag: SiteHeroTag
  hero: SiteWayHead
  glance: SiteWayRow[]
  facts: HomepageFact[]
  see: SiteWayHead
  steps: SiteWayStep[]
  tallest: SiteWayStepId[]
  split: SiteWayHead
  parts: HomepageFact[]
  fit: SiteWayHead
  fits: HomepageFact[]
  start: SiteWayHead
  path: HomepageFact[]
  comes: SiteWayHead
  features: SiteWayFeature[]
  questions: () => FaqEntry[]
  source?: SiteWaySource
}

export interface SiteWayProps {
  page: SiteWayPage
}

export interface SiteWayGlanceProps {
  page: SiteWayPage
}

export interface SiteWayFrontProps {
  id: SiteSendingWayId
}
