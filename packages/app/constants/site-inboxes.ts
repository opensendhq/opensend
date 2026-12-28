import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteInboxesSteps } from '@/types/interfaces/site-inboxes'
import {
  At,
  BellRinging,
  BracketsCurly,
  ChatsCircle,
  HandPalm,
  MagnifyingGlass,
  Note,
  PaperPlaneTilt,
  PencilSimpleLine,
  ShieldCheck,
  Tag,
  Trash,
  UserCheck,
  UserCircle,
} from '@phosphor-icons/react'
import { DASHBOARD_LABELS_MAX, DASHBOARD_TRASH_DAYS } from '@repo/api/constants/dashboard-inboxes'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_INBOXES_RESOURCES: string[] = ['inboxes', 'threads', 'drafts', 'labels', 'notes']

export const SITE_INBOXES_METHOD_COUNT: number = DOCS_RESOURCES.filter((resource) =>
  SITE_INBOXES_RESOURCES.includes(resource.id),
).reduce((count, resource) => count + resource.methods.length, 0)

export const SITE_INBOXES_ROW_MS: number = 3200

export const SITE_INBOXES_STEP_IDS: SiteInboxesSteps = {
  LIST: 'list',
  TAKE: 'take',
  ANSWER: 'answer',
  TOLD: 'told',
}

export const SITE_INBOXES_PAYLOAD: string =
  DOCS_INDEX.events.find((event) => event.type === DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED)
    ?.payload ?? ''

export const SITE_INBOXES_LIMITS: HomepageFact[] = [
  {
    id: 'address',
    icon: At,
    title: () => m['site.inboxes.addressTitle'](),
    line: () => m['site.inboxes.addressLine'](),
  },
  {
    id: 'labels',
    icon: Tag,
    title: () => m['site.inboxes.labelsTitle']({ count: DASHBOARD_LABELS_MAX }),
    line: () => m['site.inboxes.labelsLine'](),
  },
  {
    id: 'trash',
    icon: Trash,
    title: () => m['site.inboxes.trashTitle']({ count: DASHBOARD_TRASH_DAYS }),
    line: () => m['site.inboxes.trashLine'](),
  },
  {
    id: 'methods',
    icon: BracketsCurly,
    title: () => m['site.inboxes.methodsTitle']({ count: SITE_INBOXES_METHOD_COUNT }),
    line: () => m['site.inboxes.methodsLine'](),
  },
]

export const SITE_INBOXES_THREAD_FACTS: HomepageFact[] = [
  {
    id: 'join',
    icon: ChatsCircle,
    title: () => m['site.inboxes.joinTitle'](),
    line: () => m['site.inboxes.joinLine'](),
  },
  {
    id: 'take',
    icon: UserCheck,
    title: () => m['site.inboxes.takeTitle'](),
    line: () => m['site.inboxes.takeLine'](),
  },
  {
    id: 'notes',
    icon: Note,
    title: () => m['site.inboxes.notesTitle'](),
    line: () => m['site.inboxes.notesLine'](),
  },
  {
    id: 'drafts',
    icon: PencilSimpleLine,
    title: () => m['site.inboxes.draftsTitle'](),
    line: () => m['site.inboxes.draftsLine'](),
  },
]

export const SITE_INBOXES_AGENT_FACTS: HomepageFact[] = [
  {
    id: 'reply',
    icon: PencilSimpleLine,
    title: () => m['site.inboxes.agentReplyTitle'](),
    line: () => m['site.inboxes.agentReplyLine'](),
  },
  {
    id: 'sort',
    icon: Tag,
    title: () => m['site.inboxes.agentSortTitle'](),
    line: () => m['site.inboxes.agentSortLine'](),
  },
  {
    id: 'never',
    icon: HandPalm,
    title: () => m['site.inboxes.agentNeverTitle'](),
    line: () => m['site.inboxes.agentNeverLine'](),
  },
  {
    id: 'data',
    icon: ShieldCheck,
    title: () => m['site.inboxes.agentDataTitle'](),
    line: () => m['site.inboxes.agentDataLine'](),
  },
]

export const SITE_INBOXES_STEPS: SiteStep[] = [
  {
    id: SITE_INBOXES_STEP_IDS.LIST,
    icon: MagnifyingGlass,
    title: () => m['site.inboxes.stepListTitle'](),
    line: () => m['site.inboxes.stepListLine'](),
  },
  {
    id: SITE_INBOXES_STEP_IDS.TAKE,
    icon: UserCircle,
    title: () => m['site.inboxes.stepTakeTitle'](),
    line: () => m['site.inboxes.stepTakeLine'](),
  },
  {
    id: SITE_INBOXES_STEP_IDS.ANSWER,
    icon: PaperPlaneTilt,
    title: () => m['site.inboxes.stepAnswerTitle'](),
    line: () => m['site.inboxes.stepAnswerLine'](),
  },
  {
    id: SITE_INBOXES_STEP_IDS.TOLD,
    icon: BellRinging,
    title: () => m['site.inboxes.stepToldTitle'](),
    line: () =>
      m['site.inboxes.stepToldLine']({ event: DASHBOARD_WEBHOOK_EVENTS.INBOX_EMAIL_RECEIVED }),
  },
]

export const SITE_INBOXES_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.inboxes.mailboxQ'](), a: m['site.inboxes.mailboxA']() },
  { q: m['site.inboxes.domainQ'](), a: m['site.inboxes.domainA']() },
  { q: m['site.inboxes.agentQ'](), a: m['site.inboxes.agentA']() },
  { q: m['site.inboxes.junkQ'](), a: m['site.inboxes.junkA']() },
  { q: m['site.inboxes.twoQ'](), a: m['site.inboxes.twoA']() },
  { q: m['site.inboxes.earlierQ'](), a: m['site.inboxes.earlierA']() },
  { q: m['site.inboxes.planQ'](), a: m['site.inboxes.planA']() },
  { q: m['site.inboxes.resendQ'](), a: m['site.inboxes.resendA']() },
]
