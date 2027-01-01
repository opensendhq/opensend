import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import {
  SITE_AGENT_CLAUDE_CODE_COMMAND,
  SITE_AGENT_FILE_CLAUDE_USER,
  SITE_AGENT_FILE_MCP,
  SITE_AGENT_HTTP_ENTRY,
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_SERVER,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_TEST_ADDRESS,
  SITE_AGENT_WAYS,
  siteAgentJson,
  siteAgentToolCount,
} from '@/constants/site-agent-clients'
import { SITE_SKILL_INSTALL } from '@/constants/site-agent-files'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  Article,
  BracketsCurly,
  ChatCircleText,
  CheckCircle,
  Clock,
  EyeSlash,
  HourglassMedium,
  MagnifyingGlass,
  Play,
  PlugsConnected,
  ShieldCheck,
  Terminal,
  TextAlignLeft,
  XCircle,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const SITE_AGENT_CLAUDE_CODE_TOOL: string = `mcp__${SITE_AGENT_SERVER}__`

const SITE_AGENT_CLAUDE_CODE_CHECK: string = `claude mcp list\nclaude mcp get ${SITE_AGENT_SERVER}`

const SITE_AGENT_CLAUDE_CODE_FAILS: string = `claude mcp get ${SITE_AGENT_SERVER}\nclaude mcp reset-project-choices\nclaude --debug=mcp`

const SITE_AGENT_CLAUDE_CODE_RULES: string = siteAgentJson({
  permissions: {
    allow: [
      `${SITE_AGENT_CLAUDE_CODE_TOOL}emails_list`,
      `${SITE_AGENT_CLAUDE_CODE_TOOL}emails_get`,
      `${SITE_AGENT_CLAUDE_CODE_TOOL}logs_*`,
    ],
    ask: [
      `${SITE_AGENT_CLAUDE_CODE_TOOL}emails_send`,
      `${SITE_AGENT_CLAUDE_CODE_TOOL}broadcasts_send`,
    ],
    deny: [`${SITE_AGENT_CLAUDE_CODE_TOOL}*_remove`],
  },
})

const SITE_AGENT_CLAUDE_CODE_SETTINGS: string = '.claude/settings.json'

export const SITE_AGENT_CLAUDE_CODE_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.claudeCode.heroLead'](),
    rest: () => m['site.agentClient.claudeCode.heroRest'](),
  },
  facts: [
    {
      id: 'command',
      icon: Terminal,
      title: () => m['site.agentClient.claudeCode.factCommandTitle'](),
      line: () => m['site.agentClient.claudeCode.factCommandLine'](),
    },
    {
      id: 'tools',
      icon: MagnifyingGlass,
      title: () => m['site.agentClient.claudeCode.factToolsTitle']({ count: siteAgentToolCount() }),
      line: () => m['site.agentClient.claudeCode.factToolsLine'](),
    },
    {
      id: 'rules',
      icon: ShieldCheck,
      title: () => m['site.agentClient.claudeCode.factRulesTitle'](),
      line: () => m['site.agentClient.claudeCode.factRulesLine'](),
    },
    {
      id: 'scripts',
      icon: Play,
      title: () => m['site.agentClient.claudeCode.factScriptsTitle'](),
      line: () => m['site.agentClient.claudeCode.factScriptsLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.claudeCode.setupLead'](),
    rest: () => m['site.agentClient.claudeCode.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.COMMAND,
      language: DOCS_BASH,
      code: SITE_AGENT_CLAUDE_CODE_COMMAND,
      note: () =>
        m['site.agentClient.claudeCode.setupCommandNote']({
          user: SITE_AGENT_FILE_CLAUDE_USER,
          server: SITE_AGENT_SERVER,
        }),
    },
    {
      way: SITE_AGENT_WAYS.FILE,
      file: SITE_AGENT_FILE_MCP,
      language: DOCS_JSON,
      code: SITE_AGENT_HTTP_ENTRY,
      note: () => m['site.agentClient.claudeCode.setupFileNote']({ env: SITE_AGENT_KEY_ENV }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.claudeCode.stepServerLine']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.claudeCode.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.claudeCode.stepAskLine'](),
    },
  ],
  check: {
    language: DOCS_BASH,
    code: SITE_AGENT_CLAUDE_CODE_CHECK,
    note: () => m['site.agentClient.claudeCode.checkNote'](),
  },
  control: {
    lead: () => m['site.agentClient.claudeCode.controlLead'](),
    rest: () => m['site.agentClient.claudeCode.controlRest'](),
    figure: {
      file: SITE_AGENT_CLAUDE_CODE_SETTINGS,
      language: DOCS_JSON,
      code: SITE_AGENT_CLAUDE_CODE_RULES,
      note: () => m['site.agentClient.claudeCode.controlNote'](),
    },
    facts: [
      {
        id: 'unseen',
        icon: EyeSlash,
        title: () => m['site.agentClient.claudeCode.controlUnseenTitle'](),
        line: () => m['site.agentClient.claudeCode.controlUnseenLine'](),
      },
      {
        id: 'long',
        icon: Article,
        title: () => m['site.agentClient.claudeCode.controlLongTitle'](),
        line: () => m['site.agentClient.claudeCode.controlLongLine'](),
      },
      {
        id: 'schedule',
        icon: Clock,
        title: () => m['site.agentClient.claudeCode.controlScheduleTitle'](),
        line: () => m['site.agentClient.claudeCode.controlScheduleLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.claudeCode.promptsLead'](),
    rest: () => m['site.agentClient.claudeCode.promptsRest'](),
    items: [
      {
        id: 'move',
        method: 'emails.send',
        prompt: () =>
          m['site.agentClient.claudeCode.promptMove']({
            product: PRODUCT_NAME,
            test: SITE_AGENT_TEST_ADDRESS,
          }),
        line: () => m['site.agentClient.claudeCode.promptMoveLine'](),
      },
      {
        id: 'resets',
        method: 'logs.list',
        prompt: () => m['site.agentClient.claudeCode.promptResets'](),
        line: () => m['site.agentClient.claudeCode.promptResetsLine'](),
      },
      {
        id: 'route',
        method: 'webhooks.create',
        prompt: () => m['site.agentClient.claudeCode.promptRoute'](),
        line: () => m['site.agentClient.claudeCode.promptRouteLine'](),
      },
      {
        id: 'files',
        method: 'templates.create',
        prompt: () => m['site.agentClient.claudeCode.promptFiles'](),
        line: () => m['site.agentClient.claudeCode.promptFilesLine'](),
      },
      {
        id: 'records',
        method: 'domains.get',
        prompt: () => m['site.agentClient.claudeCode.promptRecords'](),
        line: () => m['site.agentClient.claudeCode.promptRecordsLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.claudeCode.troubleLead'](),
    rest: () => m['site.agentClient.claudeCode.troubleRest'](),
    figure: {
      language: DOCS_BASH,
      code: SITE_AGENT_CLAUDE_CODE_FAILS,
    },
    facts: [
      {
        id: 'failed',
        icon: XCircle,
        title: () => m['site.agentClient.claudeCode.troubleFailedTitle'](),
        line: () => m['site.agentClient.claudeCode.troubleFailedLine'](),
      },
      {
        id: 'pending',
        icon: HourglassMedium,
        title: () => m['site.agentClient.claudeCode.troublePendingTitle'](),
        line: () =>
          m['site.agentClient.claudeCode.troublePendingLine']({ file: SITE_AGENT_FILE_MCP }),
      },
      {
        id: 'empty',
        icon: BracketsCurly,
        title: () => m['site.agentClient.claudeCode.troubleEmptyTitle'](),
        line: () => m['site.agentClient.claudeCode.troubleEmptyLine'](),
      },
      {
        id: 'spaces',
        icon: TextAlignLeft,
        title: () => m['site.agentClient.claudeCode.troubleSpacesTitle'](),
        line: () => m['site.agentClient.claudeCode.troubleSpacesLine'](),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.claudeCode.questionCli'](),
      a: () =>
        m['site.agentClient.claudeCode.answerCli']({
          bin: DOCS_FACTS.cli.bin,
          skill: SITE_SKILL_INSTALL,
        }),
    },
    {
      q: () => m['site.agentClient.claudeCode.questionTeam'](),
      a: () =>
        m['site.agentClient.claudeCode.answerTeam']({
          file: SITE_AGENT_FILE_MCP,
          env: SITE_AGENT_KEY_ENV,
        }),
    },
    {
      q: () => m['site.agentClient.claudeCode.questionConnector']({ product: PRODUCT_NAME }),
      a: () => m['site.agentClient.claudeCode.answerConnector'](),
    },
  ],
}
