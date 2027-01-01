import {
  SITE_AGENT_ADDRESS,
  SITE_AGENT_CLIENT_KINDS,
  SITE_AGENT_STEP_IDS,
  siteAgentAddress,
  siteAgentSendingTools,
  siteAgentSignsIn,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type {
  SiteAgentClient,
  SiteAgentGuide,
  SiteAgentPrompt,
  SiteAgentQuestionIds,
  SiteAgentSharedQuestion,
} from '@/types/interfaces/site-agent-clients'
import {
  Briefcase,
  Globe,
  Key,
  ListMagnifyingGlass,
  Lock,
  PaperPlaneTilt,
  Prohibit,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_AGENT_PROMPTS_SHOWN: number = 6

export const SITE_AGENT_QUESTION_IDS: SiteAgentQuestionIds = {
  SIGN_IN: 'sign-in',
  LIMIT: 'limit',
  LOGS: 'logs',
  CHECK: 'check',
  CLOSE: 'close',
  HOST: 'host',
}

export const SITE_AGENT_APP_FACTS: HomepageFact[] = [
  {
    id: 'server',
    icon: Lock,
    title: () => m['site.agentClient.appServerTitle'](),
    line: () => m['site.agentClient.appServerLine'](),
  },
  {
    id: 'sending',
    icon: PaperPlaneTilt,
    title: () => m['site.agentClient.appSendingTitle'](),
    line: () => m['site.agentClient.appSendingLine'](),
  },
]

export const SITE_AGENT_PROMPTS: SiteAgentPrompt[] = [
  {
    id: 'domain',
    method: 'domains.create',
    prompt: () => m['site.agentClient.promptDomain'](),
    line: () => m['site.agentClient.promptDomainLine'](),
  },
  {
    id: 'send',
    method: 'emails.send',
    prompt: () => m['site.agentClient.promptSend'](),
    line: () => m['site.agentClient.promptSendLine'](),
  },
  {
    id: 'bounced',
    method: 'emails.list',
    prompt: () => m['site.agentClient.promptBounced'](),
    line: () => m['site.agentClient.promptBouncedLine'](),
  },
  {
    id: 'logs',
    method: 'logs.list',
    prompt: () => m['site.agentClient.promptLogs'](),
    line: () => m['site.agentClient.promptLogsLine'](),
  },
  {
    id: 'webhook',
    method: 'webhooks.create',
    prompt: () => m['site.agentClient.promptWebhook'](),
    line: () => m['site.agentClient.promptWebhookLine'](),
  },
  {
    id: 'contact',
    method: 'contacts.create',
    prompt: () => m['site.agentClient.promptContact'](),
    line: () => m['site.agentClient.promptContactLine'](),
  },
  {
    id: 'draft',
    method: 'broadcasts.create',
    prompt: () => m['site.agentClient.promptDraft'](),
    line: () => m['site.agentClient.promptDraftLine'](),
  },
]

export const siteAgentPrompts = (
  client: SiteAgentClient,
  own: SiteAgentPrompt[],
): SiteAgentPrompt[] =>
  SITE_AGENT_PROMPTS
    .filter(
      ({ method }) =>
        (client.offers?.(method) ?? true) && !own.some((prompt) => prompt.method === method),
    )
    .slice(0, SITE_AGENT_PROMPTS_SHOWN)
    .map((entry) => ({ ...entry, prompt: () => `${client.mention ?? ''}${entry.prompt()}` }))

export const siteAgentCall = (sample: string, client: SiteAgentClient): string =>
  sample.replace(SITE_AGENT_ADDRESS, siteAgentAddress(client))

export const siteAgentSteps = (
  client: SiteAgentClient,
  name: string,
  steps: SiteStep[],
): SiteStep[] =>
  siteAgentSignsIn(client)
    ? steps
    : [
        {
          id: SITE_AGENT_STEP_IDS.KEY,
          icon: Key,
          title: () => m['site.agentClient.stepKeyTitle'](),
          line: () => m['site.agentClient.stepKeyLine']({ client: name }),
        },
        ...steps,
      ]

export const siteAgentControls = (client: SiteAgentClient, name: string): HomepageFact[] => [
  {
    id: 'sending',
    icon: PaperPlaneTilt,
    title: () =>
      siteAgentSignsIn(client)
        ? m['dashboard.authorize.choices.sending.label']()
        : m['site.agentClient.controlSendingTitle'](),
    line: () =>
      m['site.agentClient.controlSendingLine']({
        count: siteAgentSendingTools(client).length,
        total: siteAgentToolCount(client),
      }),
  },
  siteAgentSignsIn(client)
    ? {
        id: 'workspace',
        icon: Briefcase,
        title: () => m['site.agentClient.controlWorkspaceTitle'](),
        line: () => m['site.agentClient.controlWorkspaceLine'](),
      }
    : {
        id: 'domain',
        icon: Globe,
        title: () => m['site.agentClient.controlDomainTitle'](),
        line: () => m['site.agentClient.controlDomainLine'](),
      },
  {
    id: 'revoke',
    icon: Prohibit,
    title: () => m['site.agentClient.controlRevokeTitle'](),
    line: () => m['site.agentClient.controlRevokeLine']({ client: name }),
  },
  {
    id: 'logs',
    icon: ListMagnifyingGlass,
    title: () => m['site.agentClient.controlLogsTitle'](),
    line: () => m['site.agentClient.controlLogsLine'](),
  },
]

const sharedQuestions = (client: SiteAgentClient, name: string): SiteAgentSharedQuestion[] => [
  {
    id: SITE_AGENT_QUESTION_IDS.SIGN_IN,
    q: m['site.agentClient.questionSignIn']({ client: name, product: PRODUCT_NAME }),
    a: siteAgentSignsIn(client)
      ? m['site.agentClient.answerSignInOnce']({ client: name, product: PRODUCT_NAME })
      : m['site.agentClient.answerSignIn'](),
  },
  {
    id: SITE_AGENT_QUESTION_IDS.LIMIT,
    q: m['site.agentClient.questionLimit'](),
    a: siteAgentSignsIn(client)
      ? m['site.agentClient.answerLimitSignIn']()
      : m['site.agentClient.answerLimit'](),
  },
  {
    id: SITE_AGENT_QUESTION_IDS.LOGS,
    q: m['site.agentClient.questionLogs'](),
    a: m['site.agentClient.answerLogs']({ client: name }),
  },
  {
    id: SITE_AGENT_QUESTION_IDS.CHECK,
    q: m['site.agentClient.questionCheck'](),
    a: m['site.agentClient.answerCheck'](),
  },
  {
    id: SITE_AGENT_QUESTION_IDS.CLOSE,
    q: m['site.agentClient.questionClose'](),
    a: m['site.agentClient.answerClose'](),
  },
  {
    id: SITE_AGENT_QUESTION_IDS.HOST,
    q: m['site.agentClient.questionHost']({ product: PRODUCT_NAME }),
    a:
      client.kind === SITE_AGENT_CLIENT_KINDS.LOCAL
        ? m['site.agentClient.answerHostLocal']({ client: name })
        : m['site.agentClient.answerHostHosted']({ client: name }),
  },
]

export const siteAgentQuestions = (
  client: SiteAgentClient,
  name: string,
  { questions, answers = [] }: SiteAgentGuide,
): FaqEntry[] => [
  ...questions.map((question) => ({ q: question.q(), a: question.a() })),
  ...sharedQuestions(client, name)
    .filter(({ id }) => !answers.includes(id))
    .map(({ q, a }) => ({ q, a })),
]
