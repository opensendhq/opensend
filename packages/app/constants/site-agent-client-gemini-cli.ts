import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import {
  SITE_AGENT_FILE_GEMINI,
  SITE_AGENT_FILE_GEMINI_LOCAL,
  SITE_AGENT_GEMINI_COMMAND,
  SITE_AGENT_GEMINI_ENTRY,
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_SERVER,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_VARIABLE_BRACED,
  SITE_AGENT_WAYS,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  BracketsCurly,
  ChatCircleText,
  CheckCircle,
  ClipboardText,
  FolderSimple,
  House,
  Key,
  LinkBreak,
  ListChecks,
  PlugsConnected,
  ShieldCheck,
  TextAa,
  Warning,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'

const SITE_AGENT_GEMINI_POLICY_FILE: string = `~/.gemini/policies/${SITE_AGENT_SERVER}.toml`

const SITE_AGENT_GEMINI_POLICY: string = `[[rule]]\nmcpName = "${SITE_AGENT_SERVER}"\ntoolName = "*"\ntoolAnnotations = { readOnlyHint = true }\ndecision = "allow"\npriority = 100\n\n[[rule]]\nmcpName = "${SITE_AGENT_SERVER}"\ntoolName = ["emails_send", "broadcasts_send", "threads_reply"]\ndecision = "ask_user"\npriority = 200`

const SITE_AGENT_GEMINI_CHECK: string = 'gemini mcp list'

const SITE_AGENT_GEMINI_FAILS: string = 'gemini mcp list\ngemini --debug'

export const SITE_AGENT_GEMINI_CLI_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.gemini.heroLead'](),
    rest: () => m['site.agentClient.gemini.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'scope',
      icon: FolderSimple,
      title: () => m['site.agentClient.gemini.factScopeTitle'](),
      line: () => m['site.agentClient.gemini.factScopeLine'](),
    },
    {
      id: 'answers',
      icon: ListChecks,
      title: () => m['site.agentClient.gemini.factAnswersTitle'](),
      line: () => m['site.agentClient.gemini.factAnswersLine'](),
    },
    {
      id: 'rules',
      icon: ShieldCheck,
      title: () => m['site.agentClient.gemini.factRulesTitle'](),
      line: () => m['site.agentClient.gemini.factRulesLine'](),
    },
    {
      id: 'json',
      icon: BracketsCurly,
      title: () => m['site.agentClient.gemini.factJsonTitle'](),
      line: () => m['site.agentClient.gemini.factJsonLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.gemini.setupLead'](),
    rest: () => m['site.agentClient.gemini.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.COMMAND,
      language: DOCS_BASH,
      code: SITE_AGENT_GEMINI_COMMAND,
      note: () => m['site.agentClient.gemini.setupCommandNote']({ global: SITE_AGENT_FILE_GEMINI }),
    },
    {
      way: SITE_AGENT_WAYS.FILE,
      file: SITE_AGENT_FILE_GEMINI,
      language: DOCS_JSON,
      code: SITE_AGENT_GEMINI_ENTRY,
      note: () =>
        m['site.agentClient.gemini.setupFileNote']({
          env: SITE_AGENT_KEY_ENV,
          local: SITE_AGENT_FILE_GEMINI_LOCAL,
        }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.gemini.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.gemini.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.gemini.stepAskLine'](),
    },
  ],
  check: {
    language: DOCS_BASH,
    code: SITE_AGENT_GEMINI_CHECK,
    note: () => m['site.agentClient.gemini.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.gemini.controlLead'](),
    rest: () => m['site.agentClient.gemini.controlRest'](),
    figure: {
      file: SITE_AGENT_GEMINI_POLICY_FILE,
      language: CODE_LANGUAGES.TEXT,
      code: SITE_AGENT_GEMINI_POLICY,
      note: () => m['site.agentClient.gemini.controlNote'](),
    },
    facts: [
      {
        id: 'home',
        icon: House,
        title: () => m['site.agentClient.gemini.controlHomeTitle'](),
        line: () => m['site.agentClient.gemini.controlHomeLine'](),
      },
      {
        id: 'trust',
        icon: Warning,
        title: () => m['site.agentClient.gemini.controlTrustTitle'](),
        line: () => m['site.agentClient.gemini.controlTrustLine'](),
      },
      {
        id: 'plan',
        icon: ClipboardText,
        title: () => m['site.agentClient.gemini.controlPlanTitle'](),
        line: () => m['site.agentClient.gemini.controlPlanLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.gemini.promptsLead'](),
    rest: () => m['site.agentClient.gemini.promptsRest'](),
    items: [
      {
        id: 'bounces',
        method: 'emails.list',
        prompt: () => m['site.agentClient.gemini.promptBounces'](),
        line: () => m['site.agentClient.gemini.promptBouncesLine'](),
      },
      {
        id: 'csv',
        method: 'contacts.create',
        prompt: () => m['site.agentClient.gemini.promptCsv'](),
        line: () => m['site.agentClient.gemini.promptCsvLine'](),
      },
      {
        id: 'domains',
        method: 'domains.list',
        prompt: () => m['site.agentClient.gemini.promptDomains'](),
        line: () => m['site.agentClient.gemini.promptDomainsLine'](),
      },
      {
        id: 'inventory',
        method: 'templates.list',
        prompt: () => m['site.agentClient.gemini.promptInventory'](),
        line: () => m['site.agentClient.gemini.promptInventoryLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.gemini.troubleLead'](),
    rest: () => m['site.agentClient.gemini.troubleRest'](),
    figure: {
      language: DOCS_BASH,
      code: SITE_AGENT_GEMINI_FAILS,
      note: () => m['site.agentClient.gemini.troubleNote'](),
    },
    facts: [
      {
        id: 'url',
        icon: LinkBreak,
        title: () => m['site.agentClient.gemini.troubleUrlTitle'](),
        line: () => m['site.agentClient.gemini.troubleUrlLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'empty',
        icon: Key,
        title: () => m['site.agentClient.gemini.troubleEmptyTitle'](),
        line: () => m['site.agentClient.gemini.troubleEmptyLine']({ product: PRODUCT_NAME }),
      },
      {
        id: 'folder',
        icon: FolderSimple,
        title: () => m['site.agentClient.gemini.troubleFolderTitle'](),
        line: () => m['site.agentClient.gemini.troubleFolderLine'](),
      },
      {
        id: 'name',
        icon: TextAa,
        title: () => m['site.agentClient.gemini.troubleNameTitle'](),
        line: () => m['site.agentClient.gemini.troubleNameLine']({ server: SITE_AGENT_SERVER }),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.gemini.questionScript'](),
      a: () => m['site.agentClient.gemini.answerScript'](),
    },
    {
      q: () => m['site.agentClient.gemini.questionKey'](),
      a: () => m['site.agentClient.gemini.answerKey']({ variable: SITE_AGENT_VARIABLE_BRACED }),
    },
    {
      q: () => m['site.agentClient.gemini.questionHide'](),
      a: () => m['site.agentClient.gemini.answerHide'](),
    },
  ],
}
