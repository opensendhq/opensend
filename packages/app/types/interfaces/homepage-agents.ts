import type { HomepageEmailRow, HomepageRecordRow } from '@/types/interfaces/homepage'
import type { HomepageMcpEffect } from '@/types/types/homepage-agents'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { PointerEvent } from 'react'

export interface HomepageAgentPromptProps {
  tone?: FeatureTone
  className?: string
}

export interface HomepagePrompt {
  open: string | null
  pinned: boolean
  hold: () => void
  close: () => void
  hover: (id: string, event: PointerEvent) => void
  leave: (event: PointerEvent) => void
  toggle: (id: string) => void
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
