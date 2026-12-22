import type { DocsGuideHead, DocsPage } from '@/types/interfaces/docs'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteMoveKindState } from '@/types/types/site-move'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { ComponentType } from 'react'

export interface SiteMoveSections {
  MOVES: 'moves'
  SEND: 'send'
  DATA: 'data'
  WEBHOOKS: 'webhooks'
  DOMAIN: 'domain'
  MISSING: 'missing'
  SOURCES: 'sources'
}

export interface SiteMoveSides {
  BEFORE: 'before'
  AFTER: 'after'
}

export interface SiteMoveStepIds {
  DOMAIN: 'domain'
  SAID_NO: 'said-no'
  CALL: 'call'
  SWITCH: 'switch'
}

export interface SiteMoveKindStates {
  MOVED: 'moved'
  NEXT: 'next'
  LATER: 'later'
}

export interface SiteMoveKind {
  id: string
  icon: ComponentType<ToneIconProps>
  label: () => string
}

export interface SiteMove {
  head: DocsGuideHead
  page: DocsPage
  before: string
  after: string
  scripts: string[]
  lead: () => string
  rest: () => string
  facts: HomepageFact[]
  questions: () => FaqEntry[]
}

export interface SiteMovePageProps {
  move: SiteMove
}

export interface SiteMoveSwitchProps {
  head: DocsGuideHead
}

export interface SiteMoveKindRowProps {
  kind: SiteMoveKind
  state: SiteMoveKindState
  head: DocsGuideHead
}

export interface SiteMovePromptProps {
  lead: string
  steps: string[]
  className?: string
}
