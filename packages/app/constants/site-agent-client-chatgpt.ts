import {
  SITE_AGENT_CLIENTS,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import { SITE_AGENT_QUESTION_IDS } from '@/constants/site-agent-shared'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  ArrowsClockwise,
  At,
  Buildings,
  ChatCenteredText,
  ChatCircleText,
  EyeSlash,
  HourglassMedium,
  Key,
  MagnifyingGlass,
  PaperPlaneTilt,
  PlugsConnected,
  SignIn,
  ToggleLeft,
  Wrench,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_AGENT_CHATGPT_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.chatgpt.heroLead'](),
    rest: () => m['site.agentClient.chatgpt.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'plans',
      icon: Buildings,
      title: () => m['site.agentClient.chatgpt.factPlansTitle'](),
      line: () => m['site.agentClient.chatgpt.factPlansLine'](),
    },
    {
      id: 'tools',
      icon: Wrench,
      title: () =>
        m['site.agentClient.chatgpt.factToolsTitle']({
          count: siteAgentToolCount(SITE_AGENT_CLIENTS.chatgpt),
        }),
      line: () => m['site.agentClient.chatgpt.factToolsLine'](),
    },
    {
      id: 'signIn',
      icon: SignIn,
      title: () => m['site.agentClient.chatgpt.factSignInTitle'](),
      line: () => m['site.agentClient.chatgpt.factSignInLine'](),
    },
    {
      id: 'mention',
      icon: At,
      title: () => m['site.agentClient.chatgpt.factMentionTitle'](),
      line: () => m['site.agentClient.chatgpt.factMentionLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.chatgpt.setupLead']({ product: PRODUCT_NAME }),
    rest: () => m['site.agentClient.chatgpt.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.APP,
      steps: [
        () => m['site.agentClient.chatgpt.setupStepOne'](),
        () => m['site.agentClient.chatgpt.setupStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.chatgpt.setupStepThree'](),
        () => m['site.agentClient.chatgpt.setupStepFour'](),
        () => m['site.agentClient.chatgpt.setupStepFive']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.chatgpt.setupStepSix'](),
      ],
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.chatgpt.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.SIGN_IN,
      icon: SignIn,
      title: () => m['site.agentClient.stepSignInTitle'](),
      line: () => m['site.agentClient.chatgpt.stepSignInLine']({ product: PRODUCT_NAME }),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.chatgpt.stepAskLine']({ product: PRODUCT_NAME }),
    },
  ],
  control: {
    lead: () => m['site.agentClient.chatgpt.controlLead'](),
    rest: () => m['site.agentClient.chatgpt.controlRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.chatgpt.controlStepOne'](),
        () => m['site.agentClient.chatgpt.controlStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.chatgpt.controlStepThree'](),
        () => m['site.agentClient.chatgpt.controlStepFour'](),
      ],
      note: () => m['site.agentClient.chatgpt.controlNote'](),
    },
    facts: [
      {
        id: 'card',
        icon: PaperPlaneTilt,
        title: () => m['site.agentClient.chatgpt.controlCardTitle'](),
        line: () => m['site.agentClient.chatgpt.controlCardLine'](),
      },
      {
        id: 'admin',
        icon: ToggleLeft,
        title: () => m['site.agentClient.chatgpt.controlAdminTitle'](),
        line: () => m['site.agentClient.chatgpt.controlAdminLine'](),
      },
      {
        id: 'refresh',
        icon: ArrowsClockwise,
        title: () => m['site.agentClient.chatgpt.controlRefreshTitle']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.controlRefreshLine'](),
      },
      {
        id: 'research',
        icon: MagnifyingGlass,
        title: () => m['site.agentClient.chatgpt.controlResearchTitle'](),
        line: () => m['site.agentClient.chatgpt.controlResearchLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.chatgpt.promptsLead'](),
    rest: () => m['site.agentClient.chatgpt.promptsRest'](),
    items: [
      {
        id: 'person',
        method: 'contacts.get',
        prompt: () => m['site.agentClient.chatgpt.promptPerson']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.promptPersonLine'](),
      },
      {
        id: 'newsletters',
        method: 'broadcasts.list',
        prompt: () => m['site.agentClient.chatgpt.promptNewsletters']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.promptNewslettersLine'](),
      },
      {
        id: 'trial',
        method: 'templates.create',
        prompt: () => m['site.agentClient.chatgpt.promptTrial']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.promptTrialLine'](),
      },
      {
        id: 'reply',
        method: 'threads.reply',
        prompt: () => m['site.agentClient.chatgpt.promptReply']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.promptReplyLine'](),
      },
      {
        id: 'complaints',
        method: 'suppressions.list',
        prompt: () => m['site.agentClient.chatgpt.promptComplaints']({ product: PRODUCT_NAME }),
        line: () => m['site.agentClient.chatgpt.promptComplaintsLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.chatgpt.troubleLead'](),
    rest: () => m['site.agentClient.chatgpt.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.chatgpt.troubleStepOne'](),
        () => m['site.agentClient.chatgpt.troubleStepTwo']({ product: PRODUCT_NAME }),
        () => m['site.agentClient.chatgpt.troubleStepThree'](),
        () => m['site.agentClient.chatgpt.troubleStepFour'](),
      ],
    },
    facts: [
      {
        id: 'missing',
        icon: EyeSlash,
        title: () => m['site.agentClient.chatgpt.troubleMissingTitle'](),
        line: () => m['site.agentClient.chatgpt.troubleMissingLine'](),
      },
      {
        id: 'approval',
        icon: HourglassMedium,
        title: () => m['site.agentClient.chatgpt.troubleApprovalTitle'](),
        line: () => m['site.agentClient.chatgpt.troubleApprovalLine'](),
      },
      {
        id: 'again',
        icon: Key,
        title: () => m['site.agentClient.chatgpt.troubleAgainTitle'](),
        line: () => m['site.agentClient.chatgpt.troubleAgainLine'](),
      },
      {
        id: 'chat',
        icon: ChatCenteredText,
        title: () => m['site.agentClient.chatgpt.troubleChatTitle'](),
        line: () => m['site.agentClient.chatgpt.troubleChatLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.chatgpt.questionPhone'](),
      a: () => m['site.agentClient.chatgpt.answerPhone']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.chatgpt.questionTask'](),
      a: () => m['site.agentClient.chatgpt.answerTask'](),
    },
    {
      q: () => m['site.agentClient.chatgpt.questionOwn']({ product: PRODUCT_NAME }),
      a: () => m['site.agentClient.chatgpt.answerOwn']({ path: API_PATHS.DASHBOARD_MCP_CHATGPT }),
    },
  ],
  answers: [SITE_AGENT_QUESTION_IDS.HOST],
}
