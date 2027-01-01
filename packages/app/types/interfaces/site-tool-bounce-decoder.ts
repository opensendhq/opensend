import type { BounceAnswer } from '@/types/interfaces/bounce-decoder'
import type { SiteToolFinding } from '@/types/interfaces/site-tools'
import type { BounceDecoderExampleId } from '@/types/types/site-tool-bounce-decoder'
import type { SiteToolFindingKind } from '@/types/types/site-tools'

export interface BounceDecoderExampleIds {
  GMAIL: 'gmail'
  MICROSOFT: 'microsoft'
  LOG: 'log'
}

export interface BounceDecoderExample {
  id: BounceDecoderExampleId
  label: () => string
  text: string
}

export interface BounceAgainCopy {
  kind: SiteToolFindingKind
  title: () => string
  line: () => string
}

export interface BounceDecoderFinding extends SiteToolFinding {
  page?: string
}

export interface BounceDecoderState {
  text: string
  cut: boolean
  answer: BounceAnswer | null
  onText: (text: string) => void
  onExample: (id: string) => void
  onClear: () => void
}

export interface BounceDecoderPartProps {
  state: BounceDecoderState
}

export interface BounceDecoderFoundProps {
  answer: BounceAnswer
}
