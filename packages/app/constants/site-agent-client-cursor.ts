import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import {
  SITE_AGENT_ADDRESS,
  SITE_AGENT_CURSOR_ENTRY,
  SITE_AGENT_FILE_CURSOR,
  SITE_AGENT_FILE_CURSOR_GLOBAL,
  SITE_AGENT_HEADER,
  SITE_AGENT_KEY_ENV,
  SITE_AGENT_SERVER,
  SITE_AGENT_STEP_IDS,
  SITE_AGENT_TEST_ADDRESS,
  SITE_AGENT_VARIABLE_BRACED,
  SITE_AGENT_VARIABLE_CURSOR,
  SITE_AGENT_WAYS,
  siteAgentJson,
} from '@/constants/site-agent-clients'
import type { SiteAgentGuide } from '@/types/interfaces/site-agent-clients'
import {
  BracketsCurly,
  ChatCenteredText,
  ChatCircleText,
  CheckCircle,
  CloudSlash,
  FileCode,
  Files,
  FolderSimple,
  GitBranch,
  Globe,
  Key,
  Lightning,
  LinkSimple,
  PlugsConnected,
  ShieldCheck,
  Tag,
  Terminal,
  UsersThree,
} from '@phosphor-icons/react'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

const SITE_AGENT_CURSOR_TERMINAL_FILE: string = '~/.grok/config.toml'

const SITE_AGENT_CURSOR_RULES_FILE: string = '.cursor/permissions.json'

const SITE_AGENT_CURSOR_RULES_HOME: string = '~/.cursor/permissions.json'

const SITE_AGENT_CURSOR_TERMINAL_COMMAND: string = `grok mcp add --transport http ${SITE_AGENT_SERVER} ${SITE_AGENT_ADDRESS} \\\n  --header '${SITE_AGENT_HEADER}: Bearer ${SITE_AGENT_VARIABLE_BRACED}'`

const SITE_AGENT_CURSOR_RULES: string = siteAgentJson({
  mcpAllowlist: [
    `${SITE_AGENT_SERVER}:emails_list`,
    `${SITE_AGENT_SERVER}:emails_get`,
    `${SITE_AGENT_SERVER}:logs_*`,
  ],
  autoRun: {
    block_instructions: ['Ask me before an email or a broadcast is sent.'],
  },
})

export const SITE_AGENT_CURSOR_GUIDE: SiteAgentGuide = {
  hero: {
    lead: () => m['site.agentClient.cursor.heroLead'](),
    rest: () => m['site.agentClient.cursor.heroRest']({ product: PRODUCT_NAME }),
  },
  facts: [
    {
      id: 'file',
      icon: FileCode,
      title: () => m['site.agentClient.cursor.factFileTitle'](),
      line: () =>
        m['site.agentClient.cursor.factFileLine']({
          file: SITE_AGENT_FILE_CURSOR,
          global: SITE_AGENT_FILE_CURSOR_GLOBAL,
        }),
    },
    {
      id: 'share',
      icon: GitBranch,
      title: () => m['site.agentClient.cursor.factShareTitle'](),
      line: () => m['site.agentClient.cursor.factShareLine']({ env: SITE_AGENT_KEY_ENV }),
    },
    {
      id: 'review',
      icon: ShieldCheck,
      title: () => m['site.agentClient.cursor.factReviewTitle'](),
      line: () => m['site.agentClient.cursor.factReviewLine'](),
    },
    {
      id: 'terminal',
      icon: Terminal,
      title: () => m['site.agentClient.cursor.factTerminalTitle'](),
      line: () => m['site.agentClient.cursor.factTerminalLine'](),
    },
  ],
  setup: {
    lead: () => m['site.agentClient.cursor.setupLead'](),
    rest: () => m['site.agentClient.cursor.setupRest'](),
  },
  setups: [
    {
      way: SITE_AGENT_WAYS.FILE,
      file: SITE_AGENT_FILE_CURSOR,
      language: DOCS_JSON,
      code: SITE_AGENT_CURSOR_ENTRY,
      note: () =>
        m['site.agentClient.cursor.setupFileNote']({ interpolated: SITE_AGENT_VARIABLE_CURSOR }),
    },
    {
      way: SITE_AGENT_WAYS.COMMAND,
      language: DOCS_BASH,
      code: SITE_AGENT_CURSOR_TERMINAL_COMMAND,
      note: () =>
        m['site.agentClient.cursor.setupCommandNote']({ config: SITE_AGENT_CURSOR_TERMINAL_FILE }),
    },
  ],
  steps: [
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () => m['site.agentClient.cursor.stepServerLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.CHECK,
      icon: CheckCircle,
      title: () => m['site.agentClient.stepCheckTitle'](),
      line: () => m['site.agentClient.cursor.stepCheckLine'](),
    },
    {
      id: SITE_AGENT_STEP_IDS.ASK,
      icon: ChatCircleText,
      title: () => m['site.agentClient.stepAskTitle'](),
      line: () => m['site.agentClient.cursor.stepAskLine'](),
    },
  ],
  check: {
    steps: [
      () => m['site.agentClient.cursor.checkStepOne']({ server: SITE_AGENT_SERVER }),
      () => m['site.agentClient.cursor.checkStepTwo'](),
      () => m['site.agentClient.cursor.checkStepThree'](),
    ],
  },
  control: {
    lead: () => m['site.agentClient.cursor.controlLead'](),
    rest: () => m['site.agentClient.cursor.controlRest'](),
    figure: {
      file: SITE_AGENT_CURSOR_RULES_FILE,
      language: DOCS_JSON,
      code: SITE_AGENT_CURSOR_RULES,
      note: () => m['site.agentClient.cursor.controlNote']({ home: SITE_AGENT_CURSOR_RULES_HOME }),
    },
    facts: [
      {
        id: 'advice',
        icon: ChatCenteredText,
        title: () => m['site.agentClient.cursor.controlAdviceTitle'](),
        line: () => m['site.agentClient.cursor.controlAdviceLine'](),
      },
      {
        id: 'everything',
        icon: Lightning,
        title: () => m['site.agentClient.cursor.controlEverythingTitle'](),
        line: () => m['site.agentClient.cursor.controlEverythingLine'](),
      },
      {
        id: 'admin',
        icon: UsersThree,
        title: () => m['site.agentClient.cursor.controlAdminTitle'](),
        line: () => m['site.agentClient.cursor.controlAdminLine'](),
      },
    ],
  },
  prompts: {
    lead: () => m['site.agentClient.cursor.promptsLead'](),
    rest: () => m['site.agentClient.cursor.promptsRest'](),
    items: [
      {
        id: 'terraform',
        method: 'domains.create',
        prompt: () => m['site.agentClient.cursor.promptTerraform'](),
        line: () => m['site.agentClient.cursor.promptTerraformLine'](),
      },
      {
        id: 'open-file',
        method: 'emails.send',
        prompt: () =>
          m['site.agentClient.cursor.promptOpenFile']({ test: SITE_AGENT_TEST_ADDRESS }),
        line: () => m['site.agentClient.cursor.promptOpenFileLine'](),
      },
      {
        id: 'component',
        method: 'templates.create',
        prompt: () => m['site.agentClient.cursor.promptComponent'](),
        line: () => m['site.agentClient.cursor.promptComponentLine'](),
      },
      {
        id: 'slack',
        method: 'emails.list',
        prompt: () => m['site.agentClient.cursor.promptSlack'](),
        line: () => m['site.agentClient.cursor.promptSlackLine'](),
      },
    ],
  },
  extra: {
    icon: Tag,
    label: () => m['site.agentClient.nameLabel'](),
    lead: () => m['site.agentClient.cursor.extraLead'](),
    rest: () => m['site.agentClient.cursor.extraRest'](),
    facts: [
      {
        id: 'folders',
        icon: FolderSimple,
        title: () => m['site.agentClient.cursor.extraFoldersTitle'](),
        line: () => m['site.agentClient.cursor.extraFoldersLine'](),
      },
      {
        id: 'addresses',
        icon: Globe,
        title: () => m['site.agentClient.cursor.extraAddressesTitle'](),
        line: () => m['site.agentClient.cursor.extraAddressesLine'](),
      },
      {
        id: 'links',
        icon: LinkSimple,
        title: () => m['site.agentClient.cursor.extraLinksTitle'](),
        line: () => m['site.agentClient.cursor.extraLinksLine'](),
      },
      {
        id: 'command',
        icon: Terminal,
        title: () => m['site.agentClient.cursor.extraCommandTitle'](),
        line: () => m['site.agentClient.cursor.extraCommandLine'](),
      },
    ],
  },
  trouble: {
    lead: () => m['site.agentClient.cursor.troubleLead'](),
    rest: () => m['site.agentClient.cursor.troubleRest'](),
    figure: {
      steps: [
        () => m['site.agentClient.cursor.troubleStepOne'](),
        () => m['site.agentClient.cursor.troubleStepTwo'](),
        () => m['site.agentClient.cursor.troubleStepThree']({ server: SITE_AGENT_SERVER }),
      ],
      note: () => m['site.agentClient.cursor.troubleNote']({ server: SITE_AGENT_SERVER }),
    },
    facts: [
      {
        id: 'empty',
        icon: Key,
        title: () => m['site.agentClient.cursor.troubleEmptyTitle'](),
        line: () => m['site.agentClient.cursor.troubleEmptyLine'](),
      },
      {
        id: 'env-file',
        icon: BracketsCurly,
        title: () => m['site.agentClient.cursor.troubleEnvFileTitle'](),
        line: () => m['site.agentClient.cursor.troubleEnvFileLine'](),
      },
      {
        id: 'twice',
        icon: Files,
        title: () => m['site.agentClient.cursor.troubleTwiceTitle'](),
        line: () => m['site.agentClient.cursor.troubleTwiceLine']({ server: SITE_AGENT_SERVER }),
      },
      {
        id: 'cloud',
        icon: CloudSlash,
        title: () => m['site.agentClient.cursor.troubleCloudTitle'](),
        line: () =>
          m['site.agentClient.cursor.troubleCloudLine']({
            global: SITE_AGENT_FILE_CURSOR_GLOBAL,
            product: PRODUCT_NAME,
          }),
      },
    ],
  },
  questions: [
    {
      q: () => m['site.agentClient.cursor.questionAgain'](),
      a: () => m['site.agentClient.cursor.answerAgain'](),
    },
    {
      q: () => m['site.agentClient.cursor.questionSame'](),
      a: () =>
        m['site.agentClient.cursor.answerSame']({
          config: SITE_AGENT_CURSOR_TERMINAL_FILE,
          variable: SITE_AGENT_VARIABLE_BRACED,
        }),
    },
    {
      q: () => m['site.agentClient.cursor.questionAway'](),
      a: () => m['site.agentClient.cursor.answerAway'](),
    },
  ],
}
