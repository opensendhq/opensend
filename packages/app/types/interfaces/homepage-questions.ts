import type { HomepageQuestionGroupId } from '@/types/types/homepage-questions'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { HomepageIcon } from '@/types/types/homepage'

export interface HomepageQuestionGroupIds {
  BASICS: 'basics'
  SENDING: 'sending'
  BUILDING: 'building'
  AI: 'ai'
  PRICE: 'price'
  HOSTING: 'hosting'
}

export interface HomepageQuestionGroupMark {
  id: HomepageQuestionGroupId
  tone: FeatureTone
  icon: HomepageIcon
  title: () => string
}

export interface HomepageQuestionGroup extends HomepageQuestionGroupMark {
  items: FaqEntry[]
}

export interface HomepagePlanQuestions {
  free: FaqEntry
  past: FaqEntry
  more: FaqEntry
  yearly: FaqEntry
}
