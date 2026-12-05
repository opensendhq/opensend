import {
  CurrencyDollar,
  HardDrives,
  PaperPlaneTilt,
  Question,
  Sparkle,
  Wrench,
} from '@phosphor-icons/react'
import type {
  HomepageQuestionGroupIds,
  HomepageQuestionGroupMark,
} from '@/types/interfaces/homepage-questions'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_QUESTION_GROUP_IDS: HomepageQuestionGroupIds = {
  BASICS: 'basics',
  SENDING: 'sending',
  BUILDING: 'building',
  AI: 'ai',
  PRICE: 'price',
  HOSTING: 'hosting',
}

export const HOMEPAGE_QUESTION_GROUP_MARKS: HomepageQuestionGroupMark[] = [
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.BASICS,
    tone: FEATURE_TONES.NEUTRAL,
    icon: Question,
    title: () => m['homepage.questions.groupBasics'](),
  },
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.SENDING,
    tone: FEATURE_TONES.BLUE,
    icon: PaperPlaneTilt,
    title: () => m['homepage.questions.groupSending'](),
  },
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.BUILDING,
    tone: FEATURE_TONES.AMBER,
    icon: Wrench,
    title: () => m['homepage.questions.groupBuilding'](),
  },
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.AI,
    tone: FEATURE_TONES.VIOLET,
    icon: Sparkle,
    title: () => m['homepage.questions.groupAi'](),
  },
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.PRICE,
    tone: FEATURE_TONES.GREEN,
    icon: CurrencyDollar,
    title: () => m['homepage.questions.groupPrice'](),
  },
  {
    id: HOMEPAGE_QUESTION_GROUP_IDS.HOSTING,
    tone: FEATURE_TONES.NEUTRAL,
    icon: HardDrives,
    title: () => m['homepage.questions.groupHosting'](),
  },
]

export const HOMEPAGE_QUESTION_GROUP_HEAD_CLASS: string =
  'text-foreground flex items-center gap-3 text-[11px] leading-4'
