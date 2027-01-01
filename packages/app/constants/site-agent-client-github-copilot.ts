import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import {
  SITE_AGENT_ADDRESS,
  SITE_AGENT_BEARER_SHELL,
  SITE_AGENT_FILE_COPILOT_GLOBAL,
  SITE_AGENT_FILE_COPILOT_OLD,
  SITE_AGENT_FILE_MCP,
  SITE_AGENT_HEADER,
  SITE_AGENT_HTTP_ENTRY,
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_SERVER,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_WAYS,
  siteAgentJson,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  AppWindow,
  Buildings,
  ChatCircleText,
  CheckCircle,
  FileCode,
  GitBranch,
  GitPullRequest,
  Key,
  ListChecks,
  PlugsConnected,
  Terminal,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const SITE_AGENT_COPILOT_PREFIX: string = 'COPILOT_MCP_'

const SITE_AGENT_COPILOT_ADD: string = `copilot mcp add --transport http \\\n  --header "${SITE_AGENT_HEADER}: ${SITE_AGENT_BEARER_SHELL}" \\\n  ${SITE_AGENT_SERVER} ${SITE_AGENT_ADDRESS}`

const SITE_AGENT_COPILOT_CHECK: string = `copilot mcp list\ncopilot mcp get ${SITE_AGENT_SERVER}`

const SITE_AGENT_COPILOT_HOSTED: string = siteAgentJson({
  mcpServers: {
    [SITE_AGENT_SERVER]: {
      type: 'http',
      url: SITE_AGENT_ADDRESS,
      headers: {
        [SITE_AGENT_HEADER]: `Bearer $${SITE_AGENT_COPILOT_PREFIX}${SITE_AGENT_KEY_ENV}`,
      },
      tools: ['emails_list', 'emails_get', 'logs_list', 'domains_get'],
    },
  },
})

export const SITE_AGENT_GITHUB_COPILOT_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.copilot.heroLead'](),
    rest: () => m['site.agentClient.copilot.heroRest']({ file: SITE_AGENT_FILE_MCP }),
  },
  facts: [
    {
      id: 'file',
      icon: FileCode,
      title: () => m['site.agentClient.copilot.factFileTitle'](),
      line: () => m['site.agentClient.copilot.factFileLine']({ file: SITE_AGENT_FILE_MCP }),
    },
    {
      id: 'share',
      icon: GitBranch,
      title: () => m['site.agentClient.copilot.factShareTitle'](),
      line: () => m['site.agentClient.copilot.factShareLine']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      id: 'short',
      icon: ListChecks,
      title: () => m['site.agentClient.copilot.factShortTitle'](),
      line: () => m['site.agentClient.copilot.factShortLine'](),
    },
    {
      id: 'policy',
      icon: Buildings,
      title: () => m['site.agentClient.copilot.factPolicyTitle'](),
      line: () => m['site.agentClient.copilot.factPolicyLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.copilot.setupLead'](),
    rest: () => m['site.agentClient.copilot.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.FILE,
      file: SITE_AGENT_FILE_MCP,
      language: DOCS_JSON,
      code: SITE_AGENT_HTTP_ENTRY,
      note: () =>
        m['site.agentClient.copilot.setupFileNote']({
          global: SITE_AGENT_FILE_COPILOT_GLOBAL,
          old: SITE_AGENT_FILE_COPILOT_OLD,
        }),
    },
    {
      way: SITE_AGENT_WAYS.COMMAND,
      language: DOCS_BASH,
      code: SITE_AGENT_COPILOT_ADD,
      note: () =>
        m['site.agentClient.copilot.setupCommandNote']({ global: SITE_AGENT_FILE_COPILOT_GLOBAL }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.copilot.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.copilot.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.copilot.stepAskLine'](),
    },
  ],
  check: {
    language: DOCS_BASH,
    code: SITE_AGENT_COPILOT_CHECK,
    note: () => m['site.agentClient.copilot.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.copilot.controlLead'](),
    rest: () => m['site.agentClient.copilot.controlRest'](),
    figure: {
      caption: () => m['site.agentClient.copilot.controlCaption'](),
      language: DOCS_JSON,
      code: SITE_AGENT_COPILOT_HOSTED,
      note: () => m['site.agentClient.copilot.controlNote']({ prefix: SITE_AGENT_COPILOT_PREFIX }),
    },
    facts: [
      {
        id: 'editor',
        icon: AppWindow,
        title: () => m['site.agentClient.copilot.controlEditorTitle'](),
        line: () => m['site.agentClient.copilot.controlEditorLine'](),
      },
      {
        id: 'terminal',
        icon: Terminal,
        title: () => m['site.agentClient.copilot.controlTerminalTitle'](),
        line: () =>
          m['site.agentClient.copilot.controlTerminalLine']({ server: SITE_AGENT_SERVER }),
      },
      {
        id: 'review',
        icon: GitPullRequest,
        title: () => m['site.agentClient.copilot.controlReviewTitle'](),
        line: () => m['site.agentClient.copilot.controlReviewLine']({ product: PRODUCT_NAME }),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.copilot.promptsLead'](),
    rest: () => m['site.agentClient.copilot.promptsRest'](),
    items: [
      {
        id: 'receipts',
        method: 'logs.list',
        prompt: () => m['site.agentClient.copilot.promptReceipts'](),
        line: () => m['site.agentClient.copilot.promptReceiptsLine'](),
      },
      {
        id: 'events',
        method: 'webhooks.list',
        prompt: () => m['site.agentClient.copilot.promptEvents'](),
        line: () => m['site.agentClient.copilot.promptEventsLine'](),
      },
      {
        id: 'variables',
        method: 'templates.get',
        prompt: () => m['site.agentClient.copilot.promptVariables'](),
        line: () => m['site.agentClient.copilot.promptVariablesLine'](),
      },
      {
        id: 'table',
        method: 'emails.list',
        prompt: () => m['site.agentClient.copilot.promptTable'](),
        line: () => m['site.agentClient.copilot.promptTableLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.copilot.troubleLead'](),
    rest: () => m['site.agentClient.copilot.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.copilot.troubleStepOne'](),
        () => m['site.agentClient.copilot.troubleStepTwo'](),
        () => m['site.agentClient.copilot.troubleStepThree'](),
      ],
      note: () => m['site.agentClient.copilot.troubleNote'](),
    },
    facts: [
      {
        id: 'editor',
        icon: AppWindow,
        title: () => m['site.agentClient.copilot.troubleEditorTitle'](),
        line: () => m['site.agentClient.copilot.troubleEditorLine']({ server: SITE_AGENT_SERVER }),
      },
      {
        id: 'terminal',
        icon: Terminal,
        title: () => m['site.agentClient.copilot.troubleTerminalTitle'](),
        line: () => m['site.agentClient.copilot.troubleTerminalLine'](),
      },
      {
        id: 'hosted',
        icon: Key,
        title: () => m['site.agentClient.copilot.troubleHostedTitle'](),
        line: () =>
          m['site.agentClient.copilot.troubleHostedLine']({ prefix: SITE_AGENT_COPILOT_PREFIX }),
      },
      {
        id: 'policy',
        icon: Buildings,
        title: () => m['site.agentClient.copilot.troublePolicyTitle'](),
        line: () => m['site.agentClient.copilot.troublePolicyLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.copilot.questionAsks'](),
      a: () => m['site.agentClient.copilot.answerAsks'](),
    },
    {
      q: () => m['site.agentClient.copilot.questionOld']({ old: SITE_AGENT_FILE_COPILOT_OLD }),
      a: () => m['site.agentClient.copilot.answerOld']({ file: SITE_AGENT_FILE_MCP }),
    },
    {
      q: () => m['site.agentClient.copilot.questionMorning'](),
      a: () => m['site.agentClient.copilot.answerMorning'](),
    },
  ],
}
