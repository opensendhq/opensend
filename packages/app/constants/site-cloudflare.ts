import { DASHBOARD_SERVER_CLOUDFLARE_NAME } from '@/constants/dashboard-server'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_HOSTING_CHOOSE_SECTION } from '@/constants/docs-hosting'
import { docsPagePath } from '@/constants/docs-nav'
import {
  SITE_SENDING_WAY_IDS,
  SITE_SENDING_WAYS,
  siteSendingWayOut,
} from '@/constants/site-sending'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSendingWay } from '@/types/interfaces/site-sending'
import {
  ClockCounterClockwise,
  CloudArrowUp,
  CreditCard,
  EyeSlash,
  Flask,
  Globe,
  HardDrives,
  Hourglass,
  Key,
  Megaphone,
  PaperPlaneTilt,
  UserCircle,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_CLOUDFLARE_DOCS: string = `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_CHOOSE_SECTION}`

export const SITE_CLOUDFLARE_CHECKED: string = '2026-12-17'

export const SITE_CLOUDFLARE_SOURCE: string = 'https://developers.cloudflare.com/email-service/'

export const siteCloudflareSoon = (): boolean =>
  !SITE_SENDING_WAYS.some(
    (way) => way.id === SITE_SENDING_WAY_IDS.CLOUDFLARE && siteSendingWayOut(way),
  )

export const siteCloudflareOutWays = (): SiteSendingWay[] =>
  SITE_SENDING_WAYS.filter(siteSendingWayOut)

export const SITE_CLOUDFLARE_FACTS: HomepageFact[] = [
  {
    id: 'account',
    icon: UserCircle,
    title: () => m['site.cloudflare.factAccountTitle'](),
    line: () => m['site.cloudflare.factAccountLine'](),
  },
  {
    id: 'server',
    icon: HardDrives,
    title: () => m['site.openEmail.factServerTitle'](),
    line: () => m['site.openEmail.factServerLine']({ platform: APP_NAME }),
  },
  {
    id: 'not-built',
    icon: Hourglass,
    title: () => m['site.cloudflare.factNotBuiltTitle'](),
    line: () => m['site.cloudflare.factNotBuiltLine'](),
  },
  {
    id: 'update',
    icon: CloudArrowUp,
    title: () => m['site.cloudflare.factUpdateTitle'](),
    line: () => m['site.cloudflare.factUpdateLine'](),
  },
]

export const SITE_CLOUDFLARE_PLAN: HomepageFact[] = [
  {
    id: 'token',
    icon: Key,
    title: () => m['site.cloudflare.planTokenTitle'](),
    line: () => m['site.cloudflare.planTokenLine'](),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.cloudflare.planDomainTitle'](),
    line: () => m['site.cloudflare.planDomainLine'](),
  },
  {
    id: 'send',
    icon: PaperPlaneTilt,
    title: () => m['site.cloudflare.planSendTitle'](),
    line: () => m['site.cloudflare.planSendLine'](),
  },
]

export const SITE_CLOUDFLARE_RULES: HomepageFact[] = [
  {
    id: 'transactional',
    icon: Megaphone,
    title: () => m['site.cloudflare.ruleTransactionalTitle'](),
    line: () => m['site.cloudflare.ruleTransactionalLine'](),
  },
  {
    id: 'dns',
    icon: Globe,
    title: () => m['site.cloudflare.ruleDnsTitle'](),
    line: () => m['site.cloudflare.ruleDnsLine'](),
  },
  {
    id: 'plan',
    icon: CreditCard,
    title: () => m['site.cloudflare.rulePlanTitle'](),
    line: () => m['site.cloudflare.rulePlanLine'](),
  },
  {
    id: 'beta',
    icon: Flask,
    title: () => m['site.cloudflare.ruleBetaTitle'](),
    line: () => m['site.cloudflare.ruleBetaLine'](),
  },
  {
    id: 'events',
    icon: EyeSlash,
    title: () => m['site.cloudflare.ruleEventsTitle'](),
    line: () => m['site.cloudflare.ruleEventsLine'](),
  },
  {
    id: 'preview',
    icon: ClockCounterClockwise,
    title: () => m['site.cloudflare.rulePreviewTitle'](),
    line: () => m['site.cloudflare.rulePreviewLine'](),
  },
]

export const siteCloudflareQuestions = (): FaqEntry[] => [
  { q: m['site.cloudflare.questionWhen'](), a: m['site.cloudflare.answerWhen']() },
  { q: m['site.cloudflare.questionToday'](), a: m['site.cloudflare.answerToday']() },
  {
    q: m['site.cloudflare.questionCloud'](),
    a: m['site.cloudflare.answerCloud']({
      platform: APP_NAME,
      name: DASHBOARD_SERVER_CLOUDFLARE_NAME,
    }),
  },
  { q: m['site.cloudflare.questionMarketing'](), a: m['site.cloudflare.answerMarketing']() },
  { q: m['site.cloudflare.questionPay'](), a: m['site.cloudflare.answerPay']() },
]
