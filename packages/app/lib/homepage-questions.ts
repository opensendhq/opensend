import {
  HOMEPAGE_QUESTION_GROUP_IDS,
  HOMEPAGE_QUESTION_GROUP_MARKS,
} from '@/constants/homepage-questions'
import {
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import { namedApart, PRODUCT_NAMESAKE } from '@/constants/product-namesake'
import type { HomepageQuestionGroup } from '@/types/interfaces/homepage-questions'
import { siteCliNoted, siteLanguagesNoted } from '@/constants/site-changelog-npm'
import { SITE_PROVIDER_ANSWER, SITE_SOON_ANSWER } from '@/constants/site-services'
import { DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import type { HomepageQuestionGroupId } from '@/types/types/homepage-questions'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { homepagePlanQuestions } from '@/lib/homepage-pricing'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import { APP_NAME } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'

const basics = (): FaqEntry[] => [
  {
    q: m['homepage.questions.whatQ']({ product: PRODUCT_NAME }),
    a: m['homepage.questions.whatA'](),
  },
  { q: m['homepage.questions.whoQ'](), a: m['homepage.questions.whoA']() },
  { q: m['homepage.questions.sourceQ'](), a: m['homepage.questions.sourceA']() },
  {
    q: m['site.about.whoQ']({ product: PRODUCT_NAME }),
    a: m['site.about.whoA']({ platform: APP_NAME }),
  },
  {
    q: m['homepage.questions.nameQ']({ product: PRODUCT_NAME }),
    a: namedApart(m['homepage.questions.nameA'](PRODUCT_NAMESAKE)),
  },
  {
    q: m['homepage.questions.partQ']({ product: PRODUCT_NAME }),
    a: m['homepage.questions.partA']({ product: PRODUCT_NAME }),
  },
]

const sending = (): FaqEntry[] => [
  {
    q: m['homepage.questions.providerQ'](),
    a: SITE_PROVIDER_ANSWER(),
  },
  { q: m['site.emailApi.senderQ'](), a: m['site.emailApi.senderA']() },
  { q: m['site.domains.waitQ'](), a: m['site.domains.waitA']({ platform: APP_NAME }) },
  { q: m['homepage.questions.receiveQ'](), a: m['homepage.questions.receiveA']() },
  {
    q: m['homepage.questions.testQ'](),
    a: m['homepage.questions.testA']({
      prefix: DASHBOARD_TEST_KEY_PREFIX,
      address: dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED),
    }),
  },
  { q: m['homepage.questions.smtpQ'](), a: m['homepage.questions.smtpA']() },
]

const building = (): FaqEntry[] => [
  { q: m['homepage.questions.sdkQ'](), a: siteCliNoted(siteLanguagesNoted(m['homepage.questions.sdkA']())) },
  { q: m['site.templates.htmlQ'](), a: m['site.templates.htmlA']() },
  { q: m['homepage.questions.hooksQ'](), a: m['homepage.questions.hooksA']() },
  { q: m['site.metrics.trackedQ'](), a: m['site.metrics.trackedA']() },
  { q: m['site.features.allQ'](), a: m['site.features.allA']() },
  { q: m['site.features.soonQ'](), a: SITE_SOON_ANSWER() },
]

const assistant = (): FaqEntry[] => [
  { q: m['homepage.questions.assistantQ'](), a: m['homepage.questions.assistantA']() },
  { q: m['homepage.questions.templateQ'](), a: m['homepage.questions.templateA']() },
  { q: m['homepage.questions.changeQ'](), a: m['site.ask.answerChange']() },
  { q: m['homepage.questions.agentQ'](), a: m['homepage.questions.agentA']() },
  { q: m['site.ask.questionKeys'](), a: m['site.ask.answerKeys']() },
  { q: m['homepage.questions.modelQ'](), a: m['homepage.questions.modelA']() },
]

const price = (): FaqEntry[] => {
  const plans = homepagePlanQuestions()

  return [
    plans.free,
    plans.past,
    { q: m['homepage.pricing.marketingQ'](), a: m['homepage.pricing.marketingA']() },
    plans.yearly,
    { q: m['homepage.pricing.payQ'](), a: m['homepage.pricing.payA']() },
    { q: m['homepage.pricing.monthQ'](), a: m['homepage.pricing.monthA']() },
  ]
}

const hosting = (): FaqEntry[] => [
  { q: m['homepage.questions.hostQ'](), a: m['homepage.questions.hostA']() },
  {
    q: m['site.selfHost.questionCost'](),
    a: m['site.selfHost.answerCost']({ platform: APP_NAME }),
  },
  {
    q: m['site.security.storedQ'](),
    a: m['site.security.storedA']({ product: PRODUCT_NAME, platform: APP_NAME }),
  },
  {
    q: m['homepage.questions.migrateQ'](),
    a: m['homepage.questions.migrateA']({ product: PRODUCT_NAME }),
  },
  { q: m['homepage.questions.exportQ'](), a: m['homepage.questions.exportA']() },
  { q: m['homepage.questions.reachQ'](), a: m['homepage.questions.reachA']() },
]

const itemsOf = (id: HomepageQuestionGroupId): FaqEntry[] => {
  if (id === HOMEPAGE_QUESTION_GROUP_IDS.BASICS) return basics()
  if (id === HOMEPAGE_QUESTION_GROUP_IDS.SENDING) return sending()
  if (id === HOMEPAGE_QUESTION_GROUP_IDS.BUILDING) return building()
  if (id === HOMEPAGE_QUESTION_GROUP_IDS.AI) return assistant()
  if (id === HOMEPAGE_QUESTION_GROUP_IDS.PRICE) return price()
  return hosting()
}

export const homepageQuestionGroups = (): HomepageQuestionGroup[] =>
  HOMEPAGE_QUESTION_GROUP_MARKS.map((mark) => ({ ...mark, items: itemsOf(mark.id) }))
