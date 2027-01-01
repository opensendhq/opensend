import {
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  AppWindow,
  ArrowsClockwise,
  ChatCircleText,
  ChatsCircle,
  CheckCircle,
  EyeSlash,
  Globe,
  HourglassMedium,
  Key,
  MagnifyingGlass,
  PlugsConnected,
  Prohibit,
  RocketLaunch,
  ShieldWarning,
  Tag,
  User,
  UsersThree,
  Warning,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_AGENT_LOVABLE_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.lovable.heroLead'](),
    rest: () => m['site.agentClient.lovable.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'plans',
      icon: Tag,
      title: () => m['site.agentClient.lovable.factPlansTitle'](),
      line: () => m['site.agentClient.lovable.factPlansLine'](),
    },
    {
      id: 'chats',
      icon: ChatsCircle,
      title: () => m['site.agentClient.lovable.factChatsTitle'](),
      line: () => m['site.agentClient.lovable.factChatsLine'](),
    },
    {
      id: 'share',
      icon: UsersThree,
      title: () => m['site.agentClient.lovable.factShareTitle'](),
      line: () => m['site.agentClient.lovable.factShareLine'](),
    },
    {
      id: 'reads',
      icon: MagnifyingGlass,
      title: () => m['site.agentClient.lovable.factReadsTitle'](),
      line: () => m['site.agentClient.lovable.factReadsLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.lovable.setupLead'](),
    rest: () => m['site.agentClient.lovable.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.lovable.setupStepOne'](),
        () => m['site.agentClient.lovable.setupStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.lovable.setupStepThree'](),
        () => m['site.agentClient.lovable.setupStepFour'](),
        () => m['site.agentClient.lovable.setupStepFive'](),
      ],
      note: () => m['site.agentClient.lovable.setupNote']({ product: PRODUCT_NAME }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.lovable.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.lovable.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.lovable.stepAskLine'](),
    },
  ],
  check: {
    prompt: () => m['site.agentClient.lovable.checkPrompt']({ product: PRODUCT_NAME }),
    note: () => m['site.agentClient.lovable.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.lovable.controlLead'](),
    rest: () => m['site.agentClient.lovable.controlRest']({ product: PRODUCT_NAME }),
    figure: {
      steps: [
        () => m['site.agentClient.lovable.controlStepOne']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.lovable.controlStepTwo'](),
        () => m['site.agentClient.lovable.controlStepThree'](),
        () => m['site.agentClient.lovable.controlStepFour'](),
      ],
    },
    facts: [
      {
        id: 'all',
        icon: Warning,
        title: () => m['site.agentClient.lovable.controlAllTitle'](),
        line: () => m['site.agentClient.lovable.controlAllLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'yours',
        icon: User,
        title: () => m['site.agentClient.lovable.controlYoursTitle'](),
        line: () => m['site.agentClient.lovable.controlYoursLine'](),
      },
      {
        id: 'published',
        icon: Globe,
        title: () => m['site.agentClient.lovable.controlPublishedTitle'](),
        line: () => m['site.agentClient.lovable.controlPublishedLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.lovable.promptsLead'](),
    rest: () => m['site.agentClient.lovable.promptsRest'](),
    items: [
      {
        id: 'topics',
        method: 'topics.create',
        prompt: () => m['site.agentClient.lovable.promptTopics']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.lovable.promptTopicsLine'](),
      },
      {
        id: 'booking',
        method: 'templates.starters',
        prompt: () => m['site.agentClient.lovable.promptBooking'](),
        line: () => m['site.agentClient.lovable.promptBookingLine'](),
      },
      {
        id: 'order',
        method: 'emails.get',
        prompt: () => m['site.agentClient.lovable.promptOrder'](),
        line: () => m['site.agentClient.lovable.promptOrderLine'](),
      },
      {
        id: 'monday',
        method: 'metrics.get',
        prompt: () => m['site.agentClient.lovable.promptMonday'](),
        line: () => m['site.agentClient.lovable.promptMondayLine'](),
      },
    ],
  },
  extra: {
    icon: AppWindow,
    label: () => m['site.agentClient.appLabel'](),
    lead: () => m['site.agentClient.lovable.extraLead'](),
    rest: () => m['site.agentClient.lovable.extraRest'](),
    prompt: () =>
      m['site.agentClient.lovable.extraPrompt']({ product: PRODUCT_NAME, env: SITE_AGENT_KEY_ENV }),
    facts: [
      {
        id: 'form',
        icon: Key,
        title: () => m['site.agentClient.lovable.extraFormTitle'](),
        line: () => m['site.agentClient.lovable.extraFormLine'](),
      },
      {
        id: 'vite',
        icon: EyeSlash,
        title: () => m['site.agentClient.lovable.extraViteTitle'](),
        line: () => m['site.agentClient.lovable.extraViteLine'](),
      },
      {
        id: 'publish',
        icon: RocketLaunch,
        title: () => m['site.agentClient.lovable.extraPublishTitle'](),
        line: () => m['site.agentClient.lovable.extraPublishLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.lovable.troubleLead'](),
    rest: () => m['site.agentClient.lovable.troubleRest'](),
    figure: {
      prompt: () => m['site.agentClient.lovable.troublePrompt'](),
    },
    facts: [
      {
        id: 'grey',
        icon: Prohibit,
        title: () => m['site.agentClient.lovable.troubleGreyTitle'](),
        line: () => m['site.agentClient.lovable.troubleGreyLine'](),
      },
      {
        id: 'waiting',
        icon: HourglassMedium,
        title: () => m['site.agentClient.lovable.troubleWaitingTitle'](),
        line: () => m['site.agentClient.lovable.troubleWaitingLine'](),
      },
      {
        id: 'silent',
        icon: ArrowsClockwise,
        title: () => m['site.agentClient.lovable.troubleSilentTitle'](),
        line: () => m['site.agentClient.lovable.troubleSilentLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'strangers',
        icon: ShieldWarning,
        title: () => m['site.agentClient.lovable.troubleStrangersTitle'](),
        line: () => m['site.agentClient.lovable.troubleStrangersLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.lovable.questionItself'](),
      a: () => m['site.agentClient.lovable.answerItself']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.lovable.questionTeam'](),
      a: () => m['site.agentClient.lovable.answerTeam'](),
    },
    {
      q: () => m['site.agentClient.lovable.questionWhere'](),
      a: () => m['site.agentClient.lovable.answerWhere'](),
    },
  ],
}
