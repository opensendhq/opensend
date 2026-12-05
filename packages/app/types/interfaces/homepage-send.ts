import type { DesignSystemApiOperation } from '@/types/interfaces/design-system-api'
import type { HomepageDeliveryState, HomepageDoor } from '@/types/types/homepage'
import type { HomepageSendKind } from '@/types/types/homepage-send'
import type { Icon } from '@phosphor-icons/react'

export interface HomepageSendKinds {
  TRANSACTIONAL: 'transactional'
  MARKETING: 'marketing'
  TEMPLATE: 'template'
  SCHEDULED: 'scheduled'
}

export interface HomepageSendLetter {
  subject: string
  text: string
  when: () => string
  foot?: () => string
  note?: () => string
}

export interface HomepageSendKindEntry {
  id: HomepageSendKind
  icon: Icon
  label: () => string
  operation: () => DesignSystemApiOperation
  path: string
  answer?: string
  end: HomepageDeliveryState
  letter: HomepageSendLetter
}

export interface HomepageSendChoice {
  door: HomepageDoor
  kind: HomepageSendKind
}

export interface HomepageSendEmailProps {
  letter: HomepageSendLetter
}
