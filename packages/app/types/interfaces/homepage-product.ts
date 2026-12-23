import type { HomepageProductView } from '@/types/types/homepage-product'
import type { Icon } from '@phosphor-icons/react'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export interface HomepageProductViews {
  EDITOR: 'editor'
  AUTOMATIONS: 'automations'
  BROADCASTS: 'broadcasts'
  METRICS: 'metrics'
  ASSISTANT: 'assistant'
}

export interface HomepageProductEntry {
  id: HomepageProductView
  tone: FeatureTone
  icon: Icon
  label: () => string
  lead: () => string
  rest: () => string
  more: () => string
  to: string
}
