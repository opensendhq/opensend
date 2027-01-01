import {
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
  siteAgentSendingTools,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  AppWindow,
  ChatCircleText,
  CheckCircle,
  CloudSlash,
  CursorClick,
  Eye,
  Flask,
  Globe,
  Key,
  PlugsConnected,
  Question,
  ShieldCheck,
  SlidersHorizontal,
  Warning,
  Wrench,
  XCircle,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_AGENT_V0_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.v0.heroLead'](),
    rest: () => m['site.agentClient.v0.heroRest'](),
  },
  facts: [
    {
      id: 'tools',
      icon: Wrench,
      title: () => m['site.agentClient.v0.factToolsTitle'](),
      line: () => m['site.agentClient.v0.factToolsLine'](),
    },
    {
      id: 'mode',
      icon: ShieldCheck,
      title: () => m['site.agentClient.v0.factModeTitle'](),
      line: () => m['site.agentClient.v0.factModeLine'](),
    },
    {
      id: 'environments',
      icon: Key,
      title: () => m['site.agentClient.v0.factEnvironmentsTitle'](),
      line: () => m['site.agentClient.v0.factEnvironmentsLine'](),
    },
    {
      id: 'tries',
      icon: CursorClick,
      title: () => m['site.agentClient.v0.factTriesTitle'](),
      line: () => m['site.agentClient.v0.factTriesLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.v0.setupLead']({ product: PRODUCT_NAME }),
    rest: () => m['site.agentClient.v0.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.v0.setupStepOne'](),
        () => m['site.agentClient.v0.setupStepTwo'](),
        () => m['site.agentClient.v0.setupStepThree'](),
        () => m['site.agentClient.v0.setupStepFour'](),
      ],
      note: () => m['site.agentClient.v0.setupNote'](),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.v0.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.v0.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.v0.stepAskLine']({ product: PRODUCT_NAME }),
    },
  ],
  check: {
    prompt: () => m['site.agentClient.v0.checkPrompt']({ product: PRODUCT_NAME }),
    note: () => m['site.agentClient.v0.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.v0.controlLead'](),
    rest: () => m['site.agentClient.v0.controlRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.v0.controlStepOne'](),
        () => m['site.agentClient.v0.controlStepTwo'](),
        () => m['site.agentClient.v0.controlStepThree'](),
      ],
    },
    facts: [
      {
        id: 'auto',
        icon: Question,
        title: () => m['site.agentClient.v0.controlAutoTitle'](),
        line: () => m['site.agentClient.v0.controlAutoLine'](),
      },
      {
        id: 'full',
        icon: Warning,
        title: () => m['site.agentClient.v0.controlFullTitle'](),
        line: () => m['site.agentClient.v0.controlFullLine'](),
      },
      {
        id: 'sending',
        icon: Key,
        title: () => m['site.agentClient.v0.controlSendingTitle'](),
        line: () =>
          m['site.agentClient.v0.controlSendingLine']({ sending: siteAgentSendingTools().length }),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.v0.promptsLead'](),
    rest: () => m['site.agentClient.v0.promptsRest'](),
    items: [
      {
        id: 'welcome',
        method: 'templates.create',
        prompt: () => m['site.agentClient.v0.promptWelcome']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.v0.promptWelcomeLine'](),
      },
      {
        id: 'domain',
        method: 'domains.create',
        prompt: () => m['site.agentClient.v0.promptDomain']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.v0.promptDomainLine'](),
      },
      {
        id: 'verify',
        method: 'domains.verify',
        prompt: () => m['site.agentClient.v0.promptVerify'](),
        line: () => m['site.agentClient.v0.promptVerifyLine'](),
      },
      {
        id: 'preview',
        method: 'emails.list',
        prompt: () => m['site.agentClient.v0.promptPreview'](),
        line: () => m['site.agentClient.v0.promptPreviewLine'](),
      },
    ],
  },
  extra: {
    icon: AppWindow,
    label: () => m['site.agentClient.appLabel'](),
    lead: () => m['site.agentClient.v0.extraLead'](),
    rest: () => m['site.agentClient.v0.extraRest'](),
    prompt: () =>
      m['site.agentClient.v0.extraPrompt']({ product: PRODUCT_NAME, env: SITE_AGENT_KEY_ENV }),
    facts: [
      {
        id: 'development',
        icon: SlidersHorizontal,
        title: () => m['site.agentClient.v0.extraDevelopmentTitle'](),
        line: () => m['site.agentClient.v0.extraDevelopmentLine'](),
      },
      {
        id: 'test',
        icon: Flask,
        title: () => m['site.agentClient.v0.extraTestTitle'](),
        line: () => m['site.agentClient.v0.extraTestLine'](),
      },
      {
        id: 'signUp',
        icon: CursorClick,
        title: () => m['site.agentClient.v0.extraSignUpTitle'](),
        line: () => m['site.agentClient.v0.extraSignUpLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.v0.troubleLead'](),
    rest: () => m['site.agentClient.v0.troubleRest']({ product: PRODUCT_NAME }),
    figure: {
      prompt: () => m['site.agentClient.v0.troublePrompt']({ product: PRODUCT_NAME }),
    },
    facts: [
      {
        id: 'preview',
        icon: Eye,
        title: () => m['site.agentClient.v0.troublePreviewTitle'](),
        line: () => m['site.agentClient.v0.troublePreviewLine'](),
      },
      {
        id: 'live',
        icon: Globe,
        title: () => m['site.agentClient.v0.troubleLiveTitle'](),
        line: () => m['site.agentClient.v0.troubleLiveLine'](),
      },
      {
        id: 'deploy',
        icon: CloudSlash,
        title: () => m['site.agentClient.v0.troubleDeployTitle'](),
        line: () => m['site.agentClient.v0.troubleDeployLine'](),
      },
      {
        id: 'card',
        icon: XCircle,
        title: () => m['site.agentClient.v0.troubleCardTitle'](),
        line: () => m['site.agentClient.v0.troubleCardLine']({ product: PRODUCT_NAME }),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.v0.questionApp'](),
      a: () => m['site.agentClient.v0.answerApp'](),
    },
    {
      q: () => m['site.agentClient.v0.questionMistake'](),
      a: () => m['site.agentClient.v0.answerMistake'](),
    },
    {
      q: () => m['site.agentClient.v0.questionBoth'](),
      a: () => m['site.agentClient.v0.answerBoth'](),
    },
  ],
}
