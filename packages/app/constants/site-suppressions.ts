import {
  ArrowUUpLeft,
  EnvelopeSimple,
  FlowArrow,
  HandPalm,
  Key,
  ListMagnifyingGlass,
  Megaphone,
  Prohibit,
  ShieldCheck,
  Stack,
  Warning,
  XCircle,
} from '@phosphor-icons/react'
import {
  DASHBOARD_REFUSALS,
  DASHBOARD_SUPPRESSION_REASONS,
} from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_SUPPRESSED_COLUMNS } from '@/constants/dashboard-suppressed-lists'
import type { SiteSuppressionsSteps } from '@/types/interfaces/site-suppressions'
import type { DashboardSuppressed } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import { SITE_MS_PER_DAY, SITE_MS_PER_HOUR } from '@/constants/site'
import type { HomepageFact } from '@/types/interfaces/homepage'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import { APP_NAME } from '@repo/api/constants/app-config'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { SiteStep } from '@/types/interfaces/site'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { dashboardAgo } from '@/lib/dashboard-format'

const agoOf = (ms: number): string => dashboardAgo(new Date(Date.now() - ms).toISOString())

export const SITE_SUPPRESSIONS_RESOURCES: string[] = ['suppressions']

export const SITE_SUPPRESSIONS_TABLE_CLASS: string = 'rounded-none border-0'

export const SITE_SUPPRESSIONS_COLUMN_IDS: string[] = ['email', 'reason', 'added']

export const SITE_SUPPRESSIONS_COLUMNS = (): DataColumn<DashboardSuppressed>[] =>
  DASHBOARD_SUPPRESSED_COLUMNS().filter((column) =>
    SITE_SUPPRESSIONS_COLUMN_IDS.includes(column.id),
  )

export const SITE_SUPPRESSIONS_ROWS = (): DashboardSuppressed[] => [
  {
    id: 'sup_05',
    email: 'old-address@example.net',
    reason: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
    detail: '550 5.1.1 The email account does not exist.',
    removable: true,
    added: agoOf(2 * SITE_MS_PER_HOUR),
  },
  {
    id: 'sup_04',
    email: 'linus@example.org',
    reason: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
    detail: '',
    removable: false,
    added: agoOf(SITE_MS_PER_DAY),
  },
  {
    id: 'sup_03',
    email: 'ada@example.com',
    reason: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    detail: '',
    removable: true,
    added: agoOf(3 * SITE_MS_PER_DAY),
  },
  {
    id: 'sup_02',
    email: 'gone@example.com',
    reason: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
    detail: '550 No such user',
    removable: true,
    added: agoOf(5 * SITE_MS_PER_DAY),
  },
  {
    id: 'sup_01',
    email: 'billing@example.org',
    reason: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    detail: '',
    removable: true,
    added: agoOf(12 * SITE_MS_PER_DAY),
  },
]

export const SITE_SUPPRESSIONS_REASONS: HomepageFact[] = [
  {
    id: DASHBOARD_SUPPRESSION_REASONS.BOUNCE,
    icon: XCircle,
    title: () => m['site.suppressions.bounceTitle'](),
    line: () => m['site.suppressions.bounceLine'](),
  },
  {
    id: DASHBOARD_SUPPRESSION_REASONS.COMPLAINT,
    icon: Warning,
    title: () => m['site.suppressions.complaintTitle'](),
    line: () => m['site.suppressions.complaintLine'](),
  },
  {
    id: DASHBOARD_SUPPRESSION_REASONS.MANUAL,
    icon: HandPalm,
    title: () => m['site.suppressions.manualTitle'](),
    line: () => m['site.suppressions.manualLine'](),
  },
  {
    id: 'kept',
    icon: ShieldCheck,
    title: () => m['site.suppressions.keptTitle'](),
    line: () => m['site.suppressions.keptLine']({ platform: APP_NAME }),
  },
]

export const SITE_SUPPRESSIONS_GUARDS: HomepageFact[] = [
  {
    id: 'stop',
    icon: XCircle,
    title: () => m['site.suppressions.stopTitle'](),
    line: () => m['site.suppressions.stopLine'](),
  },
  {
    id: 'stay',
    icon: Warning,
    title: () => m['site.suppressions.stayTitle'](),
    line: () => m['site.suppressions.stayLine'](),
  },
  {
    id: 'read',
    icon: ListMagnifyingGlass,
    title: () => m['site.suppressions.readTitle'](),
    line: () => m['site.suppressions.readLine'](),
  },
  {
    id: 'who',
    icon: Key,
    title: () => m['site.suppressions.whoTitle'](),
    line: () => m['site.suppressions.whoLine'](),
  },
]

export const SITE_SUPPRESSIONS_REFUSAL_CODE: string = DASHBOARD_REFUSALS.SEND_REFUSED

export const SITE_SUPPRESSIONS_REFUSAL_REQUEST: string = 'req_5f2c81d09ab3'

export const SITE_SUPPRESSIONS_REFUSAL_STATUS: number =
  DOCS_INDEX.errors.find((error) => error.code === SITE_SUPPRESSIONS_REFUSAL_CODE)?.status ?? 0

export const SITE_SUPPRESSIONS_REFUSAL_BODY: string = JSON.stringify(
  {
    error: {
      type:
        DOCS_INDEX.errors.find((error) => error.code === SITE_SUPPRESSIONS_REFUSAL_CODE)?.type ??
        '',
      code: SITE_SUPPRESSIONS_REFUSAL_CODE,
      message:
        DOCS_INDEX.errors.find((error) => error.code === SITE_SUPPRESSIONS_REFUSAL_CODE)?.message ??
        '',
      requestId: SITE_SUPPRESSIONS_REFUSAL_REQUEST,
    },
  },
  null,
  2,
)

export const SITE_SUPPRESSIONS_STEP_IDS: SiteSuppressionsSteps = {
  READ: 'read',
  ADD: 'add',
  REMOVE: 'remove',
}

export const SITE_SUPPRESSIONS_STEPS: SiteStep[] = [
  {
    id: SITE_SUPPRESSIONS_STEP_IDS.READ,
    icon: ListMagnifyingGlass,
    title: () => m['site.suppressions.stepReadTitle'](),
    line: () => m['site.suppressions.stepReadLine'](),
  },
  {
    id: SITE_SUPPRESSIONS_STEP_IDS.ADD,
    icon: Prohibit,
    title: () => m['site.suppressions.stepAddTitle'](),
    line: () => m['site.suppressions.stepAddLine'](),
  },
  {
    id: SITE_SUPPRESSIONS_STEP_IDS.REMOVE,
    icon: ArrowUUpLeft,
    title: () => m['site.suppressions.stepRemoveTitle'](),
    line: () => m['site.suppressions.stepRemoveLine'](),
  },
]

export const SITE_SUPPRESSIONS_WAYS: HomepageFact[] = [
  {
    id: 'single',
    icon: EnvelopeSimple,
    title: () => m['site.suppressions.singleLabel'](),
    line: () => m['site.suppressions.singleLine']({ code: SITE_SUPPRESSIONS_REFUSAL_CODE }),
  },
  {
    id: 'batch',
    icon: Stack,
    title: () => m['site.suppressions.batchLabel'](),
    line: () => m['site.suppressions.batchLine'](),
  },
  {
    id: 'broadcast',
    icon: Megaphone,
    title: () => m['site.suppressions.broadcastLabel'](),
    line: () => m['site.suppressions.broadcastLine'](),
  },
  {
    id: 'flow',
    icon: FlowArrow,
    title: () => m['site.suppressions.flowLabel'](),
    line: () => m['site.suppressions.flowLine']({ code: SITE_SUPPRESSIONS_REFUSAL_CODE }),
  },
]

export const SITE_SUPPRESSIONS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.suppressions.howQ'](), a: m['site.suppressions.howA']() },
  { q: m['site.suppressions.againQ'](), a: m['site.suppressions.againA']() },
  { q: m['site.suppressions.sameQ'](), a: m['site.suppressions.sameA']() },
  {
    q: m['site.suppressions.keptQ'](),
    a: m['site.suppressions.keptA']({ platform: APP_NAME }),
  },
  { q: m['site.suppressions.whoQ'](), a: m['site.suppressions.whoA']() },
  {
    q: m['site.suppressions.exportQ'](),
    a: m['site.suppressions.exportA']({ rows: homepageCount(DASHBOARD_EXPORT_MAX_ROWS) }),
  },
]
