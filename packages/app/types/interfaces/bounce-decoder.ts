import type { BounceCode } from '@/types/interfaces/bounce-codes'
import type { BounceAgain, BounceReceiver } from '@/types/types/bounce-codes'
import type { BounceAnswerKind } from '@/types/types/bounce-decoder'

export interface BounceAnswerKinds {
  KNOWN: 'known'
  CHOICES: 'choices'
  WORDS: 'words'
  GENERAL: 'general'
  EVENT: 'event'
  NONE: 'none'
}

export interface BounceWeights {
  PAIR_NAMED: 8
  PAIR: 7
  REPLY_NAMED: 6
  PAIR_VAGUE: 5
  ENHANCED_NAMED: 4
  REPLY_FIRST: 3
  ENHANCED: 2
  REPLY: 1
}

export interface BounceScores {
  SAME_CODE: 400
  SAME_DETAIL: 300
  SAME_REPLY: 50
  SAME_SHAPE: 20
  SAME_RECEIVER: 200
  ANY_RECEIVER: 5
  OTHER_RECEIVER: -300
}

export interface BounceMeaning {
  title: string
  means: string
  fix: string
  page?: string
  lasting?: boolean
  again?: BounceAgain
}

export interface BounceEvent {
  types: string[]
  meaning: BounceMeaning
}

export interface BounceFind {
  at: number
  end: number
  reply: string | null
  enhanced: string | null
  weight: number
}

export interface BounceRecipient {
  at: number
  address: string
}

export interface BounceMatch {
  code: BounceCode
  score: number
}

export interface BounceHost {
  ends: string
  receiver: BounceReceiver
}

export interface BounceSign {
  text: string
  receiver: BounceReceiver
}

export interface BouncePhrase {
  texts: string[]
  code?: string
  meaning?: string
  answered?: boolean
}

export interface BounceFragment {
  code: BounceCode
  texts: string[]
}

export interface BounceHaystack {
  flat: string
  stripped: string
}

export interface BounceRead {
  kind: BounceAnswerKind
  main: BounceFind | null
  words: string | null
  codes: BounceCode[]
  general: BounceMeaning | null
}

export interface BounceAnswer {
  kind: BounceAnswerKind
  reply: string | null
  enhanced: string | null
  words: string | null
  server: string | null
  receiver: BounceReceiver | null
  recipient: string | null
  recipients: number
  lasting: boolean | null
  gaveUp: boolean
  again: BounceAgain | null
  codes: BounceCode[]
  general: BounceMeaning | null
  around: BounceCode | null
}
