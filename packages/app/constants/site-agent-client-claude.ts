import {
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  ArrowsClockwise,
  ChatCircleText,
  CloudSlash,
  DeviceMobile,
  Lock,
  MagnifyingGlass,
  PencilSimple,
  PlugsConnected,
  Prohibit,
  ShieldCheck,
  SignIn,
  UsersThree,
  Warning,
  Wrench,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_AGENT_CLAUDE_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.claude.heroLead'](),
    rest: () => m['site.agentClient.claude.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'plans',
      icon: UsersThree,
      title: () => m['site.agentClient.claude.factPlansTitle'](),
      line: () => m['site.agentClient.claude.factPlansLine'](),
    },
    {
      id: 'apps',
      icon: DeviceMobile,
      title: () => m['site.agentClient.claude.factAppsTitle'](),
      line: () => m['site.agentClient.claude.factAppsLine'](),
    },
    {
      id: 'sign-in',
      icon: SignIn,
      title: () => m['site.agentClient.claude.factSignInTitle'](),
      line: () => m['site.agentClient.claude.factSignInLine']({ product: PRODUCT_NAME }),
    },
    {
      id: 'tools',
      icon: Wrench,
      title: () => m['site.agentClient.claude.factToolsTitle']({ count: siteAgentToolCount() }),
      line: () => m['site.agentClient.claude.factToolsLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.claude.setupLead'](),
    rest: () => m['site.agentClient.claude.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.claude.setupStepOne'](),
        () => m['site.agentClient.claude.setupStepTwo'](),
        () => m['site.agentClient.claude.setupStepThree'](),
        () => m['site.agentClient.claude.setupStepFour'](),
        () => m['site.agentClient.claude.setupStepFive'](),
      ],
      note: () => m['site.agentClient.claude.setupNote'](),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.claude.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.SIGN_IN,
      icon: SignIn,
      title: () => m['site.agentClient.stepSignInTitle'](),
      line: () =>
        m['site.agentClient.claude.stepSignInLine']({
          product: PRODUCT_NAME,
          count: siteAgentToolCount(),
        }),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.claude.stepAskLine']({ product: PRODUCT_NAME }),
    },
  ],
  control: {
    lead: () => m['site.agentClient.claude.controlLead'](),
    rest: () => m['site.agentClient.claude.controlRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.claude.controlStepOne']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.claude.controlStepTwo'](),
        () => m['site.agentClient.claude.controlStepThree'](),
        () => m['site.agentClient.claude.controlStepFour'](),
      ],
      note: () => m['site.agentClient.claude.controlNote'](),
    },
    facts: [
      {
        id: 'auto',
        icon: ShieldCheck,
        title: () => m['site.agentClient.claude.controlAutoTitle'](),
        line: () => m['site.agentClient.claude.controlAutoLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'always',
        icon: Warning,
        title: () => m['site.agentClient.claude.controlAlwaysTitle'](),
        line: () => m['site.agentClient.claude.controlAlwaysLine'](),
      },
      {
        id: 'blocked',
        icon: Prohibit,
        title: () => m['site.agentClient.claude.controlBlockedTitle'](),
        line: () => m['site.agentClient.claude.controlBlockedLine'](),
      },
      {
        id: 'research',
        icon: MagnifyingGlass,
        title: () => m['site.agentClient.claude.controlResearchTitle'](),
        line: () => m['site.agentClient.claude.controlResearchLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.claude.promptsLead'](),
    rest: () => m['site.agentClient.claude.promptsRest'](),
    items: [
      {
        id: 'newsletter',
        method: 'broadcasts.create',
        prompt: () => m['site.agentClient.claude.promptNewsletter'](),
        line: () => m['site.agentClient.claude.promptNewsletterLine'](),
      },
      {
        id: 'receipt',
        method: 'emails.list',
        prompt: () => m['site.agentClient.claude.promptReceipt'](),
        line: () => m['site.agentClient.claude.promptReceiptLine'](),
      },
      {
        id: 'support',
        method: 'drafts.create',
        prompt: () => m['site.agentClient.claude.promptSupport'](),
        line: () => m['site.agentClient.claude.promptSupportLine'](),
      },
      {
        id: 'test',
        method: 'broadcasts.test',
        prompt: () => m['site.agentClient.claude.promptTest'](),
        line: () => m['site.agentClient.claude.promptTestLine'](),
      },
      {
        id: 'months',
        method: 'metrics.get',
        prompt: () => m['site.agentClient.claude.promptMonths'](),
        line: () => m['site.agentClient.claude.promptMonthsLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.claude.troubleLead'](),
    rest: () => m['site.agentClient.claude.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.claude.troubleStepOne']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.claude.troubleStepTwo'](),
        () => m['site.agentClient.claude.troubleStepThree'](),
        () => m['site.agentClient.claude.troubleStepFour']({ product: PRODUCT_NAME }),
      ],
    },
    facts: [
      {
        id: 'reach',
        icon: CloudSlash,
        title: () => m['site.agentClient.claude.troubleReachTitle'](),
        line: () => m['site.agentClient.claude.troubleReachLine'](),
      },
      {
        id: 'sign-in',
        icon: Lock,
        title: () => m['site.agentClient.claude.troubleSignInTitle'](),
        line: () => m['site.agentClient.claude.troubleSignInLine'](),
      },
      {
        id: 'again',
        icon: ArrowsClockwise,
        title: () => m['site.agentClient.claude.troubleAgainTitle'](),
        line: () => m['site.agentClient.claude.troubleAgainLine'](),
      },
      {
        id: 'change',
        icon: PencilSimple,
        title: () => m['site.agentClient.claude.troubleChangeTitle'](),
        line: () => m['site.agentClient.claude.troubleChangeLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.claude.questionTeam'](),
      a: () => m['site.agentClient.claude.answerTeam'](),
    },
    {
      q: () => m['site.agentClient.claude.questionMonday'](),
      a: () => m['site.agentClient.claude.answerMonday'](),
    },
    {
      q: () => m['site.agentClient.claude.questionFile'](),
      a: () => m['site.agentClient.claude.answerFile']({ product: PRODUCT_NAME }),
    },
  ],
}
