import {
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  AppWindow,
  ChatCenteredText,
  ChatCircleText,
  CheckCircle,
  EyeSlash,
  Files,
  Globe,
  Key,
  LinkBreak,
  Plugs,
  PlugsConnected,
  RocketLaunch,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Trash,
  UsersThree,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BACKEND_URL } from '@repo/ui/constants/urls'

const SITE_AGENT_REPLIT_BASE: string = `${BACKEND_URL}${API_PATHS.DASHBOARD}`

export const SITE_AGENT_REPLIT_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.replit.heroLead'](),
    rest: () => m['site.agentClient.replit.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'plans',
      icon: Tag,
      title: () => m['site.agentClient.replit.factPlansTitle'](),
      line: () => m['site.agentClient.replit.factPlansLine'](),
    },
    {
      id: 'everywhere',
      icon: Files,
      title: () => m['site.agentClient.replit.factEverywhereTitle'](),
      line: () => m['site.agentClient.replit.factEverywhereLine'](),
    },
    {
      id: 'account',
      icon: UsersThree,
      title: () => m['site.agentClient.replit.factAccountTitle'](),
      line: () => m['site.agentClient.replit.factAccountLine'](),
    },
    {
      id: 'scan',
      icon: ShieldCheck,
      title: () => m['site.agentClient.replit.factScanTitle'](),
      line: () => m['site.agentClient.replit.factScanLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.replit.setupLead'](),
    rest: () => m['site.agentClient.replit.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.replit.setupStepOne'](),
        () => m['site.agentClient.replit.setupStepTwo'](),
        () => m['site.agentClient.replit.setupStepThree'](),
        () => m['site.agentClient.replit.setupStepFour']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.replit.setupStepFive'](),
      ],
      note: () => m['site.agentClient.replit.setupNote']({ product: PRODUCT_NAME }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.replit.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.replit.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.replit.stepAskLine'](),
    },
  ],
  check: {
    prompt: () => m['site.agentClient.replit.checkPrompt']({ product: PRODUCT_NAME }),
    note: () => m['site.agentClient.replit.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.replit.controlLead'](),
    rest: () => m['site.agentClient.replit.controlRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.replit.controlStepOne'](),
        () => m['site.agentClient.replit.controlStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.replit.controlStepThree'](),
        () => m['site.agentClient.replit.controlStepFour'](),
      ],
    },
    facts: [
      {
        id: 'enterprise',
        icon: SlidersHorizontal,
        title: () => m['site.agentClient.replit.controlEnterpriseTitle'](),
        line: () => m['site.agentClient.replit.controlEnterpriseLine'](),
      },
      {
        id: 'pro',
        icon: ChatCenteredText,
        title: () => m['site.agentClient.replit.controlProTitle'](),
        line: () => m['site.agentClient.replit.controlProLine'](),
      },
      {
        id: 'removed',
        icon: Trash,
        title: () => m['site.agentClient.replit.controlRemovedTitle'](),
        line: () => m['site.agentClient.replit.controlRemovedLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.replit.promptsLead'](),
    rest: () => m['site.agentClient.replit.promptsRest'](),
    items: [
      {
        id: 'event',
        method: 'events.create',
        prompt: () => m['site.agentClient.replit.promptEvent']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.replit.promptEventLine'](),
      },
      {
        id: 'series',
        method: 'automations.create',
        prompt: () => m['site.agentClient.replit.promptSeries'](),
        line: () => m['site.agentClient.replit.promptSeriesLine'](),
      },
      {
        id: 'people',
        method: 'runs.list',
        prompt: () => m['site.agentClient.replit.promptPeople'](),
        line: () => m['site.agentClient.replit.promptPeopleLine'](),
      },
      {
        id: 'report',
        method: 'metrics.get',
        prompt: () => m['site.agentClient.replit.promptReport'](),
        line: () => m['site.agentClient.replit.promptReportLine'](),
      },
    ],
  },
  extra: {
    icon: AppWindow,
    label: () => m['site.agentClient.appLabel'](),
    lead: () => m['site.agentClient.replit.extraLead'](),
    rest: () => m['site.agentClient.replit.extraRest'](),
    prompt: () =>
      m['site.agentClient.replit.extraPrompt']({ product: PRODUCT_NAME, env: SITE_AGENT_KEY_ENV }),
    facts: [
      {
        id: 'secrets',
        icon: Key,
        title: () => m['site.agentClient.replit.extraSecretsTitle'](),
        line: () => m['site.agentClient.replit.extraSecretsLine']({ env: SITE_AGENT_KEY_ENV }),
      },
      {
        id: 'connector',
        icon: Plugs,
        title: () => m['site.agentClient.replit.extraConnectorTitle'](),
        line: () =>
          m['site.agentClient.replit.extraConnectorLine']({ base: SITE_AGENT_REPLIT_BASE }),
      },
      {
        id: 'publish',
        icon: RocketLaunch,
        title: () => m['site.agentClient.replit.extraPublishTitle'](),
        line: () => m['site.agentClient.replit.extraPublishLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.replit.troubleLead']({ product: PRODUCT_NAME }),
    rest: () => m['site.agentClient.replit.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.replit.troubleStepOne']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.replit.troubleStepTwo'](),
        () => m['site.agentClient.replit.troubleStepThree'](),
      ],
    },
    facts: [
      {
        id: 'missing',
        icon: EyeSlash,
        title: () => m['site.agentClient.replit.troubleMissingTitle'](),
        line: () => m['site.agentClient.replit.troubleMissingLine'](),
      },
      {
        id: 'disconnected',
        icon: LinkBreak,
        title: () => m['site.agentClient.replit.troubleDisconnectedTitle'](),
        line: () => m['site.agentClient.replit.troubleDisconnectedLine'](),
      },
      {
        id: 'unused',
        icon: ChatCenteredText,
        title: () => m['site.agentClient.replit.troubleUnusedTitle'](),
        line: () => m['site.agentClient.replit.troubleUnusedLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'live',
        icon: Globe,
        title: () => m['site.agentClient.replit.troubleLiveTitle'](),
        line: () => m['site.agentClient.replit.troubleLiveLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.replit.questionApp'](),
      a: () => m['site.agentClient.replit.answerApp']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.replit.questionMorning'](),
      a: () => m['site.agentClient.replit.answerMorning'](),
    },
    {
      q: () => m['site.agentClient.replit.questionAlone'](),
      a: () => m['site.agentClient.replit.answerAlone'](),
    },
  ],
}
