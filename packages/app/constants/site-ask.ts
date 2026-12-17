import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteAskStepIds } from '@/types/interfaces/site-ask'
import {
  ArrowsClockwise,
  Browser,
  ChatsCircle,
  ClockCountdown,
  Cpu,
  Eye,
  EyeSlash,
  Globe,
  HandPalm,
  Key,
  ShieldCheck,
  Stack,
  TextAa,
  Timer,
  UserCircle,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_ASK_PER_WINDOW,
  DASHBOARD_ASK_STEPS_MAX,
  DASHBOARD_ASK_TIMEOUT_MS,
  DASHBOARD_CHATS_KEPT,
} from '@repo/api/constants/dashboard-ask'
import {
  DASHBOARD_ASK_BATCH_MAX,
  DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
  DASHBOARD_ASK_FILES_MAX,
  DASHBOARD_ASK_FILES_MEGABYTES,
  DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
  DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
} from '@repo/api/constants/dashboard-ask-files'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_ASK_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'ask-anything' })

export const SITE_ASK_STEP_IDS: SiteAskStepIds = {
  READ: 'read',
  PROPOSE: 'propose',
  CONFIRM: 'confirm',
}

export const SITE_ASK_MS_PER_SECOND: number = 1000

export const SITE_ASK_TIMEOUT_SECONDS: number = DASHBOARD_ASK_TIMEOUT_MS / SITE_ASK_MS_PER_SECOND

export const SITE_ASK_DOMAIN: string = 'updates.example.com'

export const SITE_ASK_ENV_KEY: string = 'OPEN_ROUTER_API_KEY'

export const SITE_ASK_ENV_MODEL: string = 'AI_CHAT_MODEL'

export const SITE_ASK_ENV_ADDRESS: string = 'OPEN_ROUTER_API_URL'

export const SITE_ASK_LIMITS: HomepageFact[] = [
  {
    id: 'questions',
    icon: ChatsCircle,
    title: () => m['site.ask.factQuestionsTitle']({ count: DASHBOARD_ASK_PER_WINDOW }),
    line: () => m['site.ask.factQuestionsLine'](),
  },
  {
    id: 'steps',
    icon: Stack,
    title: () => m['site.ask.factStepsTitle']({ count: DASHBOARD_ASK_STEPS_MAX }),
    line: () => m['site.ask.factStepsLine'](),
  },
  {
    id: 'seconds',
    icon: Timer,
    title: () => m['site.ask.factSecondsTitle']({ count: SITE_ASK_TIMEOUT_SECONDS }),
    line: () => m['site.ask.factSecondsLine'](),
  },
  {
    id: 'chats',
    icon: ClockCountdown,
    title: () => m['site.ask.factChatsTitle']({ count: DASHBOARD_CHATS_KEPT }),
    line: () => m['site.ask.factChatsLine'](),
  },
]

export const SITE_ASK_STEPS: SiteStep[] = [
  {
    id: SITE_ASK_STEP_IDS.READ,
    icon: Eye,
    title: () => m['site.ask.turnReadTitle'](),
    line: () => m['site.ask.turnReadLine'](),
  },
  {
    id: SITE_ASK_STEP_IDS.PROPOSE,
    icon: HandPalm,
    title: () => m['site.ask.turnProposeTitle'](),
    line: () => m['site.ask.turnProposeLine'](),
  },
  {
    id: SITE_ASK_STEP_IDS.CONFIRM,
    icon: ShieldCheck,
    title: () => m['site.ask.turnConfirmTitle'](),
    line: () => m['site.ask.turnConfirmLine'](),
  },
]

export const SITE_ASK_GUARDS: HomepageFact[] = [
  {
    id: 'permissions',
    icon: UserCircle,
    title: () => m['site.ask.guardPermissionsTitle'](),
    line: () => m['site.ask.guardPermissionsLine'](),
  },
  {
    id: 'secrets',
    icon: EyeSlash,
    title: () => m['site.ask.guardSecretsTitle'](),
    line: () => m['site.ask.guardSecretsLine'](),
  },
  {
    id: 'data',
    icon: ShieldCheck,
    title: () => m['site.ask.guardDataTitle'](),
    line: () => m['site.ask.guardDataLine'](),
  },
  {
    id: 'text',
    icon: TextAa,
    title: () => m['site.ask.guardTextTitle'](),
    line: () => m['site.ask.guardTextLine'](),
  },
  {
    id: 'page',
    icon: Browser,
    title: () => m['site.ask.guardPageTitle'](),
    line: () => m['site.ask.guardPageLine'](),
  },
]

export const SITE_ASK_HOST_FACTS: HomepageFact[] = [
  {
    id: 'key',
    icon: Key,
    title: () => m['site.ask.hostKeyTitle'](),
    line: () => m['site.ask.hostKeyLine']({ name: SITE_ASK_ENV_KEY }),
  },
  {
    id: 'model',
    icon: Cpu,
    title: () => m['site.ask.hostModelTitle'](),
    line: () => m['site.ask.hostModelLine']({ name: SITE_ASK_ENV_MODEL }),
  },
  {
    id: 'address',
    icon: Globe,
    title: () => m['site.ask.hostAddressTitle'](),
    line: () => m['site.ask.hostAddressLine']({ name: SITE_ASK_ENV_ADDRESS }),
  },
  {
    id: 'same',
    icon: ArrowsClockwise,
    title: () => m['site.ask.hostSameTitle'](),
    line: () => m['site.ask.hostSameLine'](),
  },
]

export const siteAskQuestions = (): FaqEntry[] => [
  { q: m['site.ask.questionChange'](), a: m['site.ask.answerChange']() },
  { q: m['site.ask.questionKeys'](), a: m['site.ask.answerKeys']() },
  {
    q: m['site.ask.questionChats'](),
    a: m['site.ask.answerChats']({ count: DASHBOARD_CHATS_KEPT }),
  },
  { q: m['site.ask.questionAgent'](), a: m['site.ask.answerAgent']() },
  { q: m['site.ask.questionDown'](), a: m['site.ask.answerDown']() },
  {
    q: m['site.ask.questionFiles'](),
    a: m['site.ask.answerFiles']({
      files: DASHBOARD_ASK_FILES_MAX,
      total: DASHBOARD_ASK_FILES_MEGABYTES,
      text: DASHBOARD_ASK_TEXT_FILE_MEGABYTES,
      image: DASHBOARD_ASK_IMAGE_FILE_MEGABYTES,
      document: DASHBOARD_ASK_DOCUMENT_FILE_MEGABYTES,
      rows: DASHBOARD_ASK_BATCH_MAX,
    }),
  },
]

export const siteAskHostRest = (): string => m['site.ask.hostRest']({ product: PRODUCT_NAME })
