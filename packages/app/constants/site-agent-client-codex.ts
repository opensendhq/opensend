import { DOCS_BASH } from '@/constants/docs'
import {
  SITE_AGENT_ADDRESS,
  SITE_AGENT_CODEX_ENTRY,
  SITE_AGENT_FILE_CODEX,
  SITE_AGENT_FILE_CODEX_LOCAL,
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_SERVER,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_TEST_ADDRESS,
  SITE_AGENT_WAYS,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import { SITE_AGENT_QUESTION_IDS } from '@/constants/site-agent-shared'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  ArrowsClockwise,
  ChatCircleText,
  CheckCircle,
  FileCode,
  FolderSimple,
  HourglassMedium,
  Key,
  ListChecks,
  Moon,
  PaperPlaneTilt,
  Play,
  PlugsConnected,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'

const SITE_AGENT_CODEX_ADD: string = `codex mcp add ${SITE_AGENT_SERVER} --url ${SITE_AGENT_ADDRESS} \\\n  --bearer-token-env-var ${SITE_AGENT_KEY_ENV}`

const SITE_AGENT_CODEX_CHECK: string = `codex mcp list\ncodex mcp get ${SITE_AGENT_SERVER} --json`

const SITE_AGENT_CODEX_RULES: string = `${SITE_AGENT_CODEX_ENTRY}\ndefault_tools_approval_mode = "writes"\ndisabled_tools = ["domains_remove", "contacts_remove"]\n\n[mcp_servers.${SITE_AGENT_SERVER}.tools.emails_send]\napproval_mode = "prompt"`

export const SITE_AGENT_CODEX_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.codex.heroLead'](),
    rest: () => m['site.agentClient.codex.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'file',
      icon: FileCode,
      title: () => m['site.agentClient.codex.factFileTitle'](),
      line: () => m['site.agentClient.codex.factFileLine']({ file: SITE_AGENT_FILE_CODEX }),
    },
    {
      id: 'key',
      icon: Key,
      title: () => m['site.agentClient.codex.factKeyTitle'](),
      line: () => m['site.agentClient.codex.factKeyLine']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      id: 'few',
      icon: ListChecks,
      title: () => m['site.agentClient.codex.factFewTitle'](),
      line: () =>
        m['site.agentClient.codex.factFewLine']({
          product: PRODUCT_NAME,
          count: siteAgentToolCount(),
        }),
    },
    {
      id: 'exec',
      icon: Play,
      title: () => m['site.agentClient.codex.factExecTitle'](),
      line: () => m['site.agentClient.codex.factExecLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.codex.setupLead'](),
    rest: () => m['site.agentClient.codex.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.COMMAND,
      language: DOCS_BASH,
      code: SITE_AGENT_CODEX_ADD,
      note: () => m['site.agentClient.codex.setupCommandNote']({ server: SITE_AGENT_SERVER }),
    },
    {
      way: SITE_AGENT_WAYS.FILE,
      file: SITE_AGENT_FILE_CODEX,
      language: CODE_LANGUAGES.TEXT,
      code: SITE_AGENT_CODEX_ENTRY,
      note: () => m['site.agentClient.codex.setupFileNote']({ local: SITE_AGENT_FILE_CODEX_LOCAL }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.codex.stepServerLine']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.codex.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.codex.stepAskLine']({ product: PRODUCT_NAME }),
    },
  ],
  check: {
    language: DOCS_BASH,
    code: SITE_AGENT_CODEX_CHECK,
    note: () => m['site.agentClient.codex.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.codex.controlLead'](),
    rest: () => m['site.agentClient.codex.controlRest'](),
    figure: {
      file: SITE_AGENT_FILE_CODEX,
      language: CODE_LANGUAGES.TEXT,
      code: SITE_AGENT_CODEX_RULES,
      note: () => m['site.agentClient.codex.controlNote'](),
    },
    facts: [
      {
        id: 'send',
        icon: PaperPlaneTilt,
        title: () => m['site.agentClient.codex.controlSendTitle'](),
        line: () => m['site.agentClient.codex.controlSendLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'lists',
        icon: ListChecks,
        title: () => m['site.agentClient.codex.controlListsTitle'](),
        line: () => m['site.agentClient.codex.controlListsLine'](),
      },
      {
        id: 'night',
        icon: Moon,
        title: () => m['site.agentClient.codex.controlNightTitle'](),
        line: () => m['site.agentClient.codex.controlNightLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.codex.promptsLead'](),
    rest: () => m['site.agentClient.codex.promptsRest'](),
    items: [
      {
        id: 'sdk',
        method: 'emails.send',
        prompt: () =>
          m['site.agentClient.codex.promptSdk']({
            product: PRODUCT_NAME,
            test: SITE_AGENT_TEST_ADDRESS,
          }),
        line: () => m['site.agentClient.codex.promptSdkLine'](),
      },
      {
        id: 'rate',
        method: 'metrics.get',
        prompt: () => m['site.agentClient.codex.promptRate'](),
        line: () => m['site.agentClient.codex.promptRateLine'](),
      },
      {
        id: 'refused',
        method: 'logs.list',
        prompt: () => m['site.agentClient.codex.promptRefused'](),
        line: () => m['site.agentClient.codex.promptRefusedLine'](),
      },
      {
        id: 'webhook',
        method: 'webhooks.deliveries',
        prompt: () => m['site.agentClient.codex.promptWebhook'](),
        line: () => m['site.agentClient.codex.promptWebhookLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.codex.troubleLead'](),
    rest: () => m['site.agentClient.codex.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.codex.troubleStepOne']({ server: SITE_AGENT_SERVER }),
        () => m['site.agentClient.codex.troubleStepTwo'](),
        () => m['site.agentClient.codex.troubleStepThree'](),
        () => m['site.agentClient.codex.troubleStepFour'](),
      ],
    },
    facts: [
      {
        id: 'empty',
        icon: Key,
        title: () => m['site.agentClient.codex.troubleEmptyTitle'](),
        line: () => m['site.agentClient.codex.troubleEmptyLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'slow',
        icon: HourglassMedium,
        title: () => m['site.agentClient.codex.troubleSlowTitle'](),
        line: () => m['site.agentClient.codex.troubleSlowLine'](),
      },
      {
        id: 'project',
        icon: FolderSimple,
        title: () => m['site.agentClient.codex.troubleProjectTitle'](),
        line: () =>
          m['site.agentClient.codex.troubleProjectLine']({ local: SITE_AGENT_FILE_CODEX_LOCAL }),
      },
      {
        id: 'restart',
        icon: ArrowsClockwise,
        title: () => m['site.agentClient.codex.troubleRestartTitle'](),
        line: () => m['site.agentClient.codex.troubleRestartLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.codex.questionAgain'](),
      a: () => m['site.agentClient.codex.answerAgain']({ product: PRODUCT_NAME }),
    },
    {
      q: () => m['site.agentClient.codex.questionNightly'](),
      a: () => m['site.agentClient.codex.answerNightly']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      q: () => m['site.agentClient.codex.questionKey'](),
      a: () => m['site.agentClient.codex.answerKey']({ env: SITE_AGENT_KEY_ENV }),
    },
  ],
  answers: [SITE_AGENT_QUESTION_IDS.SIGN_IN],
}
