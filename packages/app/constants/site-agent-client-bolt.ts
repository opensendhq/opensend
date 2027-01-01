import {
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
  siteAgentSendingTools,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  AppWindow,
  ArrowsClockwise,
  ChatCenteredText,
  ChatCircleText,
  CheckCircle,
  Clock,
  Database,
  FileCode,
  Files,
  FolderSimple,
  Key,
  PlugsConnected,
  SignIn,
  ToggleRight,
  UsersThree,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_AGENT_BOLT_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.bolt.heroLead'](),
    rest: () => m['site.agentClient.bolt.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'tools',
      icon: ToggleRight,
      title: () => m['site.agentClient.bolt.factToolsTitle'](),
      line: () =>
        m['site.agentClient.bolt.factToolsLine']({
          product: PRODUCT_NAME,
          count: siteAgentToolCount(),
        }),
    },
    {
      id: 'project',
      icon: FolderSimple,
      title: () => m['site.agentClient.bolt.factProjectTitle'](),
      line: () => m['site.agentClient.bolt.factProjectLine'](),
    },
    {
      id: 'secrets',
      icon: Key,
      title: () => m['site.agentClient.bolt.factSecretsTitle'](),
      line: () => m['site.agentClient.bolt.factSecretsLine'](),
    },
    {
      id: 'name',
      icon: ChatCenteredText,
      title: () => m['site.agentClient.bolt.factNameTitle'](),
      line: () => m['site.agentClient.bolt.factNameLine']({ product: PRODUCT_NAME }),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.bolt.setupLead'](),
    rest: () => m['site.agentClient.bolt.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.bolt.setupStepOne'](),
        () => m['site.agentClient.bolt.setupStepTwo'](),
        () => m['site.agentClient.bolt.setupStepThree']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.bolt.setupStepFour'](),
        () => m['site.agentClient.bolt.setupStepFive'](),
      ],
      note: () => m['site.agentClient.bolt.setupNote'](),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.bolt.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.bolt.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.bolt.stepAskLine'](),
    },
  ],
  check: {
    prompt: () => m['site.agentClient.bolt.checkPrompt']({ product: PRODUCT_NAME }),
    note: () => m['site.agentClient.bolt.checkNote']({ product: PRODUCT_NAME }),
  },
  control: {
    lead: () => m['site.agentClient.bolt.controlLead'](),
    rest: () => m['site.agentClient.bolt.controlRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.bolt.controlStepOne'](),
        () => m['site.agentClient.bolt.controlStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.bolt.controlStepThree'](),
        () => m['site.agentClient.bolt.controlStepFour'](),
      ],
    },
    facts: [
      {
        id: 'everywhere',
        icon: Files,
        title: () => m['site.agentClient.bolt.controlEverywhereTitle'](),
        line: () => m['site.agentClient.bolt.controlEverywhereLine'](),
      },
      {
        id: 'added',
        icon: ArrowsClockwise,
        title: () => m['site.agentClient.bolt.controlAddedTitle'](),
        line: () => m['site.agentClient.bolt.controlAddedLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'sending',
        icon: Key,
        title: () => m['site.agentClient.bolt.controlSendingTitle'](),
        line: () =>
          m['site.agentClient.bolt.controlSendingLine']({
            sending: siteAgentSendingTools().length,
            count: siteAgentToolCount(),
          }),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.bolt.promptsLead'](),
    rest: () => m['site.agentClient.bolt.promptsRest']({ product: PRODUCT_NAME }),
    items: [
      {
        id: 'waitlist',
        method: 'audiences.create',
        prompt: () => m['site.agentClient.bolt.promptWaitlist']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.bolt.promptWaitlistLine'](),
      },
      {
        id: 'form',
        method: 'logs.list',
        prompt: () => m['site.agentClient.bolt.promptForm']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.bolt.promptFormLine'](),
      },
      {
        id: 'domain',
        method: 'domains.create',
        prompt: () => m['site.agentClient.bolt.promptDomain']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.bolt.promptDomainLine'](),
      },
      {
        id: 'opening',
        method: 'broadcasts.create',
        prompt: () => m['site.agentClient.bolt.promptOpening'](),
        line: () => m['site.agentClient.bolt.promptOpeningLine'](),
      },
    ],
  },
  extra: {
    icon: AppWindow,
    label: () => m['site.agentClient.appLabel'](),
    lead: () => m['site.agentClient.bolt.extraLead']({ product: PRODUCT_NAME }),
    rest: () => m['site.agentClient.bolt.extraRest'](),
    prompt: () =>
      m['site.agentClient.bolt.extraPrompt']({ product: PRODUCT_NAME, env: SITE_AGENT_KEY_ENV }),
    facts: [
      {
        id: 'needs',
        icon: Database,
        title: () => m['site.agentClient.bolt.extraNeedsTitle'](),
        line: () => m['site.agentClient.bolt.extraNeedsLine'](),
      },
      {
        id: 'who',
        icon: UsersThree,
        title: () => m['site.agentClient.bolt.extraWhoTitle'](),
        line: () => m['site.agentClient.bolt.extraWhoLine'](),
      },
      {
        id: 'signIn',
        icon: SignIn,
        title: () => m['site.agentClient.bolt.extraSignInTitle'](),
        line: () => m['site.agentClient.bolt.extraSignInLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.bolt.troubleLead'](),
    rest: () => m['site.agentClient.bolt.troubleRest'](),
    figure: {
      prompt: () => m['site.agentClient.bolt.troublePrompt'](),
    },
    facts: [
      {
        id: 'offline',
        icon: PlugsConnected,
        title: () => m['site.agentClient.bolt.troubleOfflineTitle'](),
        line: () => m['site.agentClient.bolt.troubleOfflineLine'](),
      },
      {
        id: 'log',
        icon: Clock,
        title: () => m['site.agentClient.bolt.troubleLogTitle'](),
        line: () => m['site.agentClient.bolt.troubleLogLine'](),
      },
      {
        id: 'edit',
        icon: FileCode,
        title: () => m['site.agentClient.bolt.troubleEditTitle'](),
        line: () => m['site.agentClient.bolt.troubleEditLine'](),
      },
      {
        id: 'secrets',
        icon: Database,
        title: () => m['site.agentClient.bolt.troubleSecretsTitle'](),
        line: () => m['site.agentClient.bolt.troubleSecretsLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.bolt.questionOther'](),
      a: () => m['site.agentClient.bolt.answerOther']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.bolt.questionSignIn']({ product: PRODUCT_NAME }),
      a: () => m['site.agentClient.bolt.answerSignIn']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.bolt.questionFewer'](),
      a: () => m['site.agentClient.bolt.answerFewer'](),
    },
  ],
}
