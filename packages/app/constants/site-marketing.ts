import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import { homepageCount } from '@/lib/homepage-pricing'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import {
  AddressBook,
  CalendarBlank,
  ChartBar,
  ChartLine,
  Cube,
  Envelope,
  Flask,
  FlowArrow,
  Layout,
  Megaphone,
  Prohibit,
  SignOut,
  SlidersHorizontal,
  Tag,
  UserCircle,
  UsersThree,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const SITE_MARKETING_TEMPLATES_PATH: string = feature('templates')

export const SITE_MARKETING_AUDIENCES_PATH: string = feature('audiences')

export const SITE_MARKETING_AUTOMATIONS_PATH: string = feature('automations')

export const SITE_MARKETING_METRICS_PATH: string = feature('metrics')

export const SITE_MARKETING_LINKS_CLASS: string = 'flex flex-wrap items-center gap-x-6 gap-y-2'

export const SITE_MARKETING_FACTS: HomepageFact[] = [
  {
    id: 'blocks',
    icon: Cube,
    title: () => m['site.marketing.factBlocksTitle'](),
    line: () => m['site.marketing.factBlocksLine'](),
  },
  {
    id: 'once',
    icon: UserCircle,
    title: () => m['site.marketing.factOnceTitle'](),
    line: () => m['site.marketing.factOnceLine'](),
  },
  {
    id: 'leave',
    icon: SignOut,
    title: () => m['site.marketing.factLeaveTitle'](),
    line: () => m['site.marketing.factLeaveLine'](),
  },
  {
    id: 'copy',
    icon: Envelope,
    title: () => m['site.marketing.factCopyTitle'](),
    line: () => m['site.marketing.factCopyLine'](),
  },
]

export const SITE_MARKETING_PEOPLE_FACTS: HomepageFact[] = [
  {
    id: 'audiences',
    icon: UsersThree,
    title: () => m['site.audiences.tabAudiencesTitle'](),
    line: () => m['site.audiences.tabAudiencesLine'](),
  },
  {
    id: 'contacts',
    icon: AddressBook,
    title: () => m['site.audiences.tabContactsTitle'](),
    line: () => m['site.audiences.tabContactsLine'](),
  },
  {
    id: 'topics',
    icon: Tag,
    title: () => m['site.audiences.tabTopicsTitle'](),
    line: () => m['site.audiences.tabTopicsLine'](),
  },
  {
    id: 'properties',
    icon: SlidersHorizontal,
    title: () => m['site.audiences.tabPropertiesTitle'](),
    line: () => m['site.audiences.tabPropertiesLine'](),
  },
]

export const SITE_MARKETING_SEND_FACTS: HomepageFact[] = [
  {
    id: 'now',
    icon: CalendarBlank,
    title: () => m['site.marketing.sendNowTitle'](),
    line: () => m['site.marketing.sendNowLine'](),
  },
  {
    id: 'test',
    icon: Flask,
    title: () => m['site.marketing.sendTestTitle'](),
    line: () => m['site.marketing.sendTestLine'](),
  },
  {
    id: 'topic',
    icon: Tag,
    title: () => m['site.marketing.sendTopicTitle'](),
    line: () => m['site.marketing.sendTopicLine'](),
  },
  {
    id: 'report',
    icon: ChartBar,
    title: () => m['site.marketing.sendReportTitle'](),
    line: () => m['site.marketing.sendReportLine'](),
  },
]

export const SITE_MARKETING_SIGNPOST_ICONS: Record<string, Icon> = {
  templates: Layout,
  audiences: UsersThree,
  broadcasts: Megaphone,
  automations: FlowArrow,
  suppressions: Prohibit,
  metrics: ChartLine,
}

export const SITE_MARKETING_SIGNPOSTS: SiteSignpost[] = Object.entries(
  SITE_MARKETING_SIGNPOST_ICONS,
).flatMap(([id, icon]) =>
  HOMEPAGE_SITE_LINKS.filter((link) => link.id === id)
    .slice(0, 1)
    .map((link) => ({
      ...link,
      icon,
      label: () => m['homepage.menu.features'](),
      action: () => m['site.marketing.moreAction'](),
    })),
)

export const siteMarketingQuestions = (): FaqEntry[] => [
  { q: m['site.broadcasts.blocksQ'](), a: m['site.broadcasts.blocksA']() },
  { q: m['site.broadcasts.whoQ'](), a: m['site.broadcasts.whoA']() },
  { q: m['site.audiences.leaveQ'](), a: m['site.audiences.leaveA']() },
  { q: m['site.broadcasts.planQ'](), a: m['site.broadcasts.planA']() },
  { q: m['site.automations.startQ'](), a: m['site.automations.startA']() },
  { q: m['homepage.questions.templateQ'](), a: m['homepage.questions.templateA']() },
  { q: m['site.audiences.exportQ'](), a: m['site.audiences.exportA']({ rows: homepageCount(DASHBOARD_EXPORT_MAX_ROWS) }) },
]
