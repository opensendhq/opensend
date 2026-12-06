import type { HomepageEmailRow, HomepageRecordRow } from '@/types/interfaces/homepage'
import type { HomepageMcpEffect } from '@/types/types/homepage-agents'
import type { FeatureTone } from '@repo/ui/types/types/tones'

export interface HomepageGetStartedProps {
  tone?: FeatureTone
  className?: string
}

export interface HomepageMcpEffects {
  ARRIVE: 'arrive'
  FILTER: 'filter'
  RECORDS: 'records'
}

export interface HomepageMcpMoments {
  CALL: number
  RESULT: number
  ANSWER: number
  LENGTH: number
}

export interface HomepageMcpScript {
  id: string
  effect: HomepageMcpEffect
  tool: string
  detail: string
  prompt: () => string
  answer: () => string
}

export interface HomepageMcpAgentProps {
  script: HomepageMcpScript
  step: number
  playing: boolean
}

export interface HomepageMcpConsoleProps {
  script: HomepageMcpScript
  step: number
}

export interface HomepageMcpView {
  emails?: HomepageEmailRow[]
  records?: HomepageRecordRow[]
}
