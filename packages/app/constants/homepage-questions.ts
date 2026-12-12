import {
  CurrencyDollar,
  HardDrives,
  PaperPlaneTilt,
  Question,
  Sparkle,
  Wrench,
} from '@phosphor-icons/react'
import { siteCliNoted, siteLanguagesNoted } from '@/constants/site-changelog-npm'
import type {
  HomepageQuestionGroupIds,
  HomepageQuestionGroupMark,
} from '@/types/interfaces/homepage-questions'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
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

export const HOMEPAGE_QUESTIONS = (): FaqEntry[] => [
  { q: m['homepage.questions.hostQ'](), a: m['homepage.questions.hostA']() },
  {
    q: m['homepage.questions.providerQ'](),
    a: m['homepage.questions.providerA']({ platform: APP_NAME }),
  },
  {
    q: m['homepage.questions.migrateQ'](),
    a: m['homepage.questions.migrateA']({ product: PRODUCT_NAME }),
  },
  { q: m['homepage.questions.agentQ'](), a: m['homepage.questions.agentA']() },
  { q: m['homepage.questions.sdkQ'](), a: siteCliNoted(siteLanguagesNoted(m['homepage.questions.sdkA']())) },
  {
    q: m['homepage.questions.partQ']({ product: PRODUCT_NAME }),
    a: m['homepage.questions.partA']({ product: PRODUCT_NAME }),
  },
]
