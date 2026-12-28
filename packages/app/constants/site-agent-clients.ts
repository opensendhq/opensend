import {
  AGENT_INSTALL_ADDRESS,
  AGENT_INSTALL_CHATGPT_ADDRESS,
  AGENT_INSTALL_CHATGPT_URL,
  AGENT_INSTALL_CLAUDE_URL,
} from '@/constants/agent-installs'
import { DOCS_BASH, DOCS_JSON } from '@/constants/docs'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { docsScopesOf } from '@/lib/docs-scopes'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type {
  SiteAgentCallStepIds,
  SiteAgentClient,
  SiteAgentClientIds,
  SiteAgentClientKinds,
  SiteAgentEffect,
  SiteAgentNote,
  SiteAgentPasses,
  SiteAgentPrompt,
  SiteAgentStepIds,
  SiteAgentTool,
  SiteAgentValueIds,
  SiteAgentWays,
} from '@/types/interfaces/site-agent-clients'
import type { SiteAgentClientId, SiteAgentWay } from '@/types/types/site-agent-clients'
import {
  AppWindow,
  ArrowsClockwise,
  BracketsCurly,
  Briefcase,
  ChatCircleText,
  CheckCircle,
  Cloud,
  CloudCheck,
  Eye,
  FileCode,
  FolderSimple,
  Globe,
  Info,
  Key,
  ListMagnifyingGlass,
  Lock,
  PaperPlaneTilt,
  PencilSimple,
  PlugsConnected,
  Prohibit,
  SignIn,
  Terminal,
  TestTube,
  Trash,
  UsersThree,
  Wrench,
} from '@phosphor-icons/react'
import { isChatgptTool } from '@repo/api/constants/chatgpt-tools'
import { DASHBOARD_MCP_VERSIONS } from '@repo/api/constants/dashboard'
import { DASHBOARD_EFFECTS, DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import {
  PRODUCT_KEY_PREFIX,
  PRODUCT_NAME,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import type { DashboardOauthParty } from '@repo/api/types/interfaces/dashboard-oauth'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES, TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { ComponentType } from 'react'

export const SITE_AGENT_CLIENT_IDS: SiteAgentClientIds = {
  CLAUDE: 'claude',
  CHATGPT: 'chatgpt',
  CLAUDE_CODE: 'claude-code',
  CURSOR: 'cursor',
  CODEX: 'codex',
  GITHUB_COPILOT: 'github-copilot',
  GEMINI_CLI: 'gemini-cli',
  V0: 'v0',
  BOLT: 'bolt',
  LOVABLE: 'lovable',
  REPLIT: 'replit',
}

export const SITE_AGENT_CLIENT_KINDS: SiteAgentClientKinds = {
  LOCAL: 'local',
  HOSTED: 'hosted',
}

export const SITE_AGENT_PASSES: SiteAgentPasses = {
  HEADER: 'header',
  KEY: 'key',
  SIGN_IN: 'sign-in',
}

export const SITE_AGENT_WAYS: SiteAgentWays = {
  COMMAND: 'command',
  FILE: 'file',
  APP: 'app',
}

export const SITE_AGENT_STEP_IDS: SiteAgentStepIds = {
  KEY: 'key',
  SERVER: 'server',
  SIGN_IN: 'sign-in',
  ASK: 'ask',
}

export const SITE_AGENT_CALL_STEP_IDS: SiteAgentCallStepIds = {
  CALL: 'call',
  CHECK: 'check',
  ANSWER: 'answer',
}

export const SITE_AGENT_CHECKED: string = '2026-12-17'

export const SITE_AGENT_CHATGPT_CHECKED: string = '2026-12-23'

export const SITE_AGENT_PROMPTS_SHOWN: number = 6

export const SITE_AGENT_JSON_INDENT: number = 2

export const SITE_AGENT_SERVER: string = PRODUCT_SLUG

export const SITE_AGENT_ADDRESS: string = AGENT_INSTALL_ADDRESS

export const SITE_AGENT_KEY_ENV: string = DOCS_FACTS.sdk.keyEnv

export const SITE_AGENT_HEADER: string = 'Authorization'

export const SITE_AGENT_KEY_SAMPLE: string = `${PRODUCT_KEY_PREFIX}...`

export const SITE_AGENT_BEARER: string = 'Bearer '

export const SITE_AGENT_SIGN_IN: string = 'OAuth'

export const SITE_AGENT_BEARER_SHELL: string = `Bearer $${SITE_AGENT_KEY_ENV}`

export const SITE_AGENT_VARIABLE_BRACED: string = `\${${SITE_AGENT_KEY_ENV}}`

export const SITE_AGENT_VARIABLE_CURSOR: string = `\${env:${SITE_AGENT_KEY_ENV}}`

export const SITE_AGENT_CODEX_SETTING: string = 'bearer_token_env_var'

export const SITE_AGENT_FILE_MCP: string = '.mcp.json'

export const SITE_AGENT_FILE_CLAUDE_USER: string = '~/.claude.json'

export const SITE_AGENT_FILE_CURSOR: string = '.cursor/mcp.json'

export const SITE_AGENT_FILE_CURSOR_GLOBAL: string = '~/.cursor/mcp.json'

export const SITE_AGENT_FILE_CODEX: string = '~/.codex/config.toml'

export const SITE_AGENT_FILE_CODEX_LOCAL: string = '.codex/config.toml'

export const SITE_AGENT_FILE_COPILOT_GLOBAL: string = '~/.copilot/mcp-config.json'

export const SITE_AGENT_FILE_COPILOT_OLD: string = '.vscode/mcp.json'

export const SITE_AGENT_FILE_GEMINI: string = '~/.gemini/settings.json'

export const SITE_AGENT_FILE_GEMINI_LOCAL: string = '.gemini/settings.json'

const entryOf = (server: Record<string, unknown>): string =>
  JSON.stringify({ mcpServers: { [SITE_AGENT_SERVER]: server } }, null, SITE_AGENT_JSON_INDENT)

export const SITE_AGENT_HTTP_ENTRY: string = entryOf({
  type: 'http',
  url: SITE_AGENT_ADDRESS,
  headers: { [SITE_AGENT_HEADER]: `Bearer ${SITE_AGENT_VARIABLE_BRACED}` },
})

export const SITE_AGENT_CURSOR_ENTRY: string = entryOf({
  url: SITE_AGENT_ADDRESS,
  headers: { [SITE_AGENT_HEADER]: `Bearer ${SITE_AGENT_VARIABLE_CURSOR}` },
})

export const SITE_AGENT_GEMINI_ENTRY: string = entryOf({
  httpUrl: SITE_AGENT_ADDRESS,
  headers: { [SITE_AGENT_HEADER]: `Bearer ${SITE_AGENT_VARIABLE_BRACED}` },
})

export const SITE_AGENT_CODEX_ENTRY: string = `[mcp_servers.${SITE_AGENT_SERVER}]\nurl = "${SITE_AGENT_ADDRESS}"\n${SITE_AGENT_CODEX_SETTING} = "${SITE_AGENT_KEY_ENV}"`

export const SITE_AGENT_CLAUDE_CODE_COMMAND: string = `claude mcp add --transport http ${SITE_AGENT_SERVER} ${SITE_AGENT_ADDRESS} \\\n  --header "${SITE_AGENT_HEADER}: ${SITE_AGENT_BEARER_SHELL}"`

export const SITE_AGENT_GEMINI_COMMAND: string = `gemini mcp add --scope user --transport http \\\n  --header "${SITE_AGENT_HEADER}: ${SITE_AGENT_BEARER_SHELL}" \\\n  ${SITE_AGENT_SERVER} ${SITE_AGENT_ADDRESS}`

export const SITE_AGENT_WAY_MARKS: Record<SiteAgentWay, ComponentType<ToneIconProps>> = {
  [SITE_AGENT_WAYS.COMMAND]: Terminal,
  [SITE_AGENT_WAYS.FILE]: FileCode,
  [SITE_AGENT_WAYS.APP]: AppWindow,
}

export const SITE_AGENT_WAY_LABELS: Record<SiteAgentWay, () => string> = {
  [SITE_AGENT_WAYS.COMMAND]: () => m['site.agentClient.wayCommand'](),
  [SITE_AGENT_WAYS.FILE]: () => m['site.agentClient.wayFile'](),
  [SITE_AGENT_WAYS.APP]: () => m['site.agentClient.wayApp'](),
}

const SITE_AGENT_HOSTED_NOTE: SiteAgentNote = {
  id: 'hosted',
  icon: Cloud,
  title: () => m['site.agentClient.hostedTitle'](),
  line: (client) => m['site.agentClient.hostedLine']({ client }),
}

const SITE_AGENT_BUILDER_NOTE: SiteAgentNote = {
  id: 'builder',
  icon: Wrench,
  title: () => m['site.agentClient.builderToolsTitle'](),
  line: (client) => m['site.agentClient.builderToolsLine']({ client }),
}

export const SITE_AGENT_CLIENTS: Record<SiteAgentClientId, SiteAgentClient> = {
  [SITE_AGENT_CLIENT_IDS.CLAUDE]: {
    id: SITE_AGENT_CLIENT_IDS.CLAUDE,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: false,
    pass: SITE_AGENT_PASSES.SIGN_IN,
    docs: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp',
    install: {
      href: AGENT_INSTALL_CLAUDE_URL,
      label: () => m['site.agentClient.installClaude'](),
      line: () => m['site.agentClient.installClaudeLine']({ address: SITE_AGENT_ADDRESS }),
    },
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.claudeStepOne'](),
          () => m['site.agentClient.claudeStepTwo'](),
          () => m['site.agentClient.claudeStepThree'](),
          () => m['site.agentClient.claudeStepFour'](),
          () => m['site.agentClient.claudeStepFive'](),
        ],
      },
    ],
    notes: [
      {
        id: 'cloud',
        icon: Cloud,
        title: () => m['site.agentClient.claudeCloudTitle'](),
        line: () => m['site.agentClient.claudeCloudLine'](),
      },
      {
        id: 'headers',
        icon: BracketsCurly,
        title: () => m['site.agentClient.claudeHeadersTitle'](),
        line: () => m['site.agentClient.claudeHeadersLine'](),
      },
      {
        id: 'team',
        icon: UsersThree,
        title: () => m['site.agentClient.claudeTeamTitle'](),
        line: () => m['site.agentClient.claudeTeamLine'](),
      },
      {
        id: 'plan',
        icon: PlugsConnected,
        title: () => m['site.agentClient.claudePlanTitle'](),
        line: () => m['site.agentClient.claudePlanLine'](),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.CHATGPT]: {
    id: SITE_AGENT_CLIENT_IDS.CHATGPT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: false,
    pass: SITE_AGENT_PASSES.SIGN_IN,
    docs: 'https://help.openai.com/articles/12584461',
    checked: SITE_AGENT_CHATGPT_CHECKED,
    address: AGENT_INSTALL_CHATGPT_ADDRESS,
    offers: isChatgptTool,
    install: {
      href: AGENT_INSTALL_CHATGPT_URL,
      label: () => m['site.agentClient.installChatgpt'](),
      line: () => m['site.agentClient.installChatgptLine'](),
    },
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.chatgptStepOne'](),
          () => m['site.agentClient.chatgptStepTwo']({ product: PRODUCT_NAME }),
          () => m['site.agentClient.chatgptStepThree'](),
          () => m['site.agentClient.chatgptStepFour']({ product: PRODUCT_NAME }),
          () => m['site.agentClient.chatgptStepFive']({ product: PRODUCT_NAME }),
        ],
      },
    ],
    notes: [
      {
        id: 'tools',
        icon: Wrench,
        title: () => m['site.agentClient.chatgptToolsTitle'](),
        line: () => m['site.agentClient.chatgptToolsLine'](),
      },
      {
        id: 'allowed',
        icon: UsersThree,
        title: () => m['site.agentClient.chatgptAllowedTitle'](),
        line: () => m['site.agentClient.chatgptAllowedLine'](),
      },
      SITE_AGENT_HOSTED_NOTE,
    ],
  },
  [SITE_AGENT_CLIENT_IDS.CLAUDE_CODE]: {
    id: SITE_AGENT_CLIENT_IDS.CLAUDE_CODE,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    builder: false,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://code.claude.com/docs/en/mcp',
    setups: [
      {
        way: SITE_AGENT_WAYS.COMMAND,
        language: DOCS_BASH,
        code: SITE_AGENT_CLAUDE_CODE_COMMAND,
        note: () => m['site.agentClient.claudeCodeCommandNote']({ env: SITE_AGENT_KEY_ENV }),
      },
      {
        way: SITE_AGENT_WAYS.FILE,
        file: SITE_AGENT_FILE_MCP,
        language: DOCS_JSON,
        code: SITE_AGENT_HTTP_ENTRY,
        note: () => m['site.agentClient.claudeCodeFileNote']({ env: SITE_AGENT_KEY_ENV }),
      },
    ],
    notes: [
      {
        id: 'type',
        icon: BracketsCurly,
        title: () => m['site.agentClient.claudeCodeTypeTitle'](),
        line: () => m['site.agentClient.claudeCodeTypeLine'](),
      },
      {
        id: 'scope',
        icon: FolderSimple,
        title: () => m['site.agentClient.claudeCodeScopeTitle'](),
        line: () =>
          m['site.agentClient.claudeCodeScopeLine']({
            file: SITE_AGENT_FILE_MCP,
            user: SITE_AGENT_FILE_CLAUDE_USER,
          }),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.CURSOR]: {
    id: SITE_AGENT_CLIENT_IDS.CURSOR,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    builder: false,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://docs.grok.com/build/agents-window/mcp',
    setups: [
      {
        way: SITE_AGENT_WAYS.FILE,
        file: SITE_AGENT_FILE_CURSOR,
        language: DOCS_JSON,
        code: SITE_AGENT_CURSOR_ENTRY,
        note: () => m['site.agentClient.cursorFileNote']({ global: SITE_AGENT_FILE_CURSOR_GLOBAL }),
      },
    ],
    notes: [
      {
        id: 'name',
        icon: Info,
        title: () => m['site.agentClient.cursorNameTitle'](),
        line: () => m['site.agentClient.cursorNameLine'](),
      },
      {
        id: 'env',
        icon: BracketsCurly,
        title: () => m['site.agentClient.cursorEnvTitle'](),
        line: () => m['site.agentClient.cursorEnvLine']({ variable: SITE_AGENT_VARIABLE_CURSOR }),
      },
      {
        id: 'profile',
        icon: Terminal,
        title: () => m['site.agentClient.cursorProfileTitle'](),
        line: () => m['site.agentClient.cursorProfileLine'](),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.CODEX]: {
    id: SITE_AGENT_CLIENT_IDS.CODEX,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    builder: false,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://learn.chatgpt.com/docs/extend/mcp?surface=cli',
    setups: [
      {
        way: SITE_AGENT_WAYS.FILE,
        file: SITE_AGENT_FILE_CODEX,
        language: CODE_LANGUAGES.TEXT,
        code: SITE_AGENT_CODEX_ENTRY,
        note: () => m['site.agentClient.codexFileNote']({ local: SITE_AGENT_FILE_CODEX_LOCAL }),
      },
    ],
    notes: [
      {
        id: 'env',
        icon: Key,
        title: () => m['site.agentClient.codexEnvTitle'](),
        line: () => m['site.agentClient.codexEnvLine']({ setting: SITE_AGENT_CODEX_SETTING }),
      },
      {
        id: 'login',
        icon: Prohibit,
        title: () => m['site.agentClient.codexLoginTitle'](),
        line: () => m['site.agentClient.codexLoginLine'](),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.GITHUB_COPILOT]: {
    id: SITE_AGENT_CLIENT_IDS.GITHUB_COPILOT,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    builder: false,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://code.visualstudio.com/docs/agents/reference/mcp-configuration',
    setups: [
      {
        way: SITE_AGENT_WAYS.FILE,
        file: SITE_AGENT_FILE_MCP,
        language: DOCS_JSON,
        code: SITE_AGENT_HTTP_ENTRY,
        note: () =>
          m['site.agentClient.copilotFileNote']({ global: SITE_AGENT_FILE_COPILOT_GLOBAL }),
      },
    ],
    notes: [
      {
        id: 'editor',
        icon: AppWindow,
        title: () => m['site.agentClient.copilotEditorTitle'](),
        line: () => m['site.agentClient.copilotEditorLine'](),
      },
      {
        id: 'env',
        icon: BracketsCurly,
        title: () => m['site.agentClient.copilotEnvTitle'](),
        line: () => m['site.agentClient.copilotEnvLine']({ variable: SITE_AGENT_VARIABLE_BRACED }),
      },
      {
        id: 'old',
        icon: FileCode,
        title: () => m['site.agentClient.copilotOldTitle'](),
        line: () => m['site.agentClient.copilotOldLine']({ file: SITE_AGENT_FILE_COPILOT_OLD }),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.GEMINI_CLI]: {
    id: SITE_AGENT_CLIENT_IDS.GEMINI_CLI,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    builder: false,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md',
    setups: [
      {
        way: SITE_AGENT_WAYS.COMMAND,
        language: DOCS_BASH,
        code: SITE_AGENT_GEMINI_COMMAND,
        note: () => m['site.agentClient.geminiCommandNote']({ env: SITE_AGENT_KEY_ENV }),
      },
      {
        way: SITE_AGENT_WAYS.FILE,
        file: SITE_AGENT_FILE_GEMINI,
        language: DOCS_JSON,
        code: SITE_AGENT_GEMINI_ENTRY,
        note: () => m['site.agentClient.geminiFileNote']({ local: SITE_AGENT_FILE_GEMINI_LOCAL }),
      },
    ],
    notes: [
      {
        id: 'url',
        icon: BracketsCurly,
        title: () => m['site.agentClient.geminiUrlTitle'](),
        line: () => m['site.agentClient.geminiUrlLine'](),
      },
      {
        id: 'key',
        icon: Lock,
        title: () => m['site.agentClient.geminiKeyTitle'](),
        line: () => m['site.agentClient.geminiKeyLine'](),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.V0]: {
    id: SITE_AGENT_CLIENT_IDS.V0,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: true,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://v0.app/docs/MCP',
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.v0StepOne'](),
          () => m['site.agentClient.v0StepTwo'](),
          () => m['site.agentClient.v0StepThree'](),
        ],
      },
    ],
    notes: [SITE_AGENT_HOSTED_NOTE, SITE_AGENT_BUILDER_NOTE],
  },
  [SITE_AGENT_CLIENT_IDS.BOLT]: {
    id: SITE_AGENT_CLIENT_IDS.BOLT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: true,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://support.bolt.new/integrations/mcp',
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.boltStepOne'](),
          () => m['site.agentClient.boltStepTwo'](),
          () => m['site.agentClient.boltStepThree'](),
          () => m['site.agentClient.boltStepFour'](),
          () => m['site.agentClient.boltStepFive'](),
        ],
      },
    ],
    notes: [
      {
        id: 'test',
        icon: TestTube,
        title: () => m['site.agentClient.boltTestTitle'](),
        line: () => m['site.agentClient.boltTestLine']({ product: PRODUCT_NAME }),
      },
      SITE_AGENT_HOSTED_NOTE,
      SITE_AGENT_BUILDER_NOTE,
    ],
  },
  [SITE_AGENT_CLIENT_IDS.LOVABLE]: {
    id: SITE_AGENT_CLIENT_IDS.LOVABLE,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: true,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://docs.lovable.dev/integrations/custom-mcp',
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.lovableStepOne'](),
          () => m['site.agentClient.lovableStepTwo'](),
          () => m['site.agentClient.lovableStepThree'](),
        ],
      },
    ],
    notes: [
      SITE_AGENT_HOSTED_NOTE,
      {
        id: 'chat',
        icon: ChatCircleText,
        title: () => m['site.agentClient.lovableChatTitle'](),
        line: () => m['site.agentClient.lovableChatLine'](),
      },
    ],
  },
  [SITE_AGENT_CLIENT_IDS.REPLIT]: {
    id: SITE_AGENT_CLIENT_IDS.REPLIT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    builder: true,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://docs.replit.com/build/connect-via-mcp',
    setups: [
      {
        way: SITE_AGENT_WAYS.APP,
        steps: [
          () => m['site.agentClient.replitStepOne'](),
          () => m['site.agentClient.replitStepTwo'](),
          () => m['site.agentClient.replitStepThree'](),
          () => m['site.agentClient.replitStepFour'](),
          () => m['site.agentClient.replitStepFive'](),
        ],
      },
    ],
    notes: [SITE_AGENT_HOSTED_NOTE, SITE_AGENT_BUILDER_NOTE],
  },
}

export const SITE_AGENT_VALUE_IDS: SiteAgentValueIds = {
  ADDRESS: 'address',
  HEADER: 'header',
  TOKEN: 'token',
  KEY: 'key',
  SIGN_IN: 'sign-in',
}

export const siteAgentAddress = (client?: SiteAgentClient): string =>
  client?.address ?? SITE_AGENT_ADDRESS

export const siteAgentSignsIn = (client?: SiteAgentClient): boolean =>
  client?.pass === SITE_AGENT_PASSES.SIGN_IN

export const siteAgentParty = (client: SiteAgentClient, name: string): DashboardOauthParty => ({
  client: name,
  redirectHost: client.install ? new URL(client.install.href).host : '',
  local: false,
  app: false,
})

export const siteAgentValues = (client: SiteAgentClient): PropertyListItem[] => {
  const address: PropertyListItem = {
    id: SITE_AGENT_VALUE_IDS.ADDRESS,
    label: m['site.agentClient.valueAddress'](),
    tokens: [
      { text: siteAgentAddress(client), kind: TOKEN_KINDS.STRING },
    ],
  }
  if (siteAgentSignsIn(client)) {
    return [
      address,
      {
        id: SITE_AGENT_VALUE_IDS.SIGN_IN,
        label: m['site.agentClient.valueSignIn'](),
        value: SITE_AGENT_SIGN_IN,
      },
    ]
  }
  if (client.pass === SITE_AGENT_PASSES.KEY) {
    return [
      address,
      {
        id: SITE_AGENT_VALUE_IDS.KEY,
        label: m['site.agentClient.valueKey'](),
        tokens: [{ text: SITE_AGENT_KEY_SAMPLE, kind: TOKEN_KINDS.HOLE }],
      },
    ]
  }

  return [
    address,
    {
      id: SITE_AGENT_VALUE_IDS.HEADER,
      label: m['site.agentClient.valueHeader'](),
      tokens: [{ text: SITE_AGENT_HEADER, kind: TOKEN_KINDS.KEY }],
    },
    {
      id: SITE_AGENT_VALUE_IDS.TOKEN,
      label: m['site.agentClient.valueToken'](),
      tokens: [
        { text: SITE_AGENT_BEARER, kind: TOKEN_KINDS.KEYWORD },
        { text: SITE_AGENT_KEY_SAMPLE, kind: TOKEN_KINDS.HOLE },
      ],
    },
  ]
}

export const siteAgentClientOf = (id: string): SiteAgentClient | null => {
  const known = valuesOf(SITE_AGENT_CLIENT_IDS).find((entry) => entry === id)
  return known ? SITE_AGENT_CLIENTS[known] : null
}

export const siteAgentTool = (name: string): SiteAgentTool | null => {
  for (const resource of DOCS_RESOURCES) {
    const method = resource.methods.find((entry) => entry.name === name)
    if (method?.tool) {
      return {
        resource: resource.id,
        call: method.call,
        title: method.title,
        tool: method.tool,
        effect: method.effect,
      }
    }
  }
  return null
}

const siteAgentMethods = (client?: SiteAgentClient): DashboardDocsMethodSummary[] =>
  DOCS_RESOURCES
    .flatMap((resource) => resource.methods)
    .filter((method) => method.tool && (client?.offers?.(method.name) ?? true))

export const siteAgentToolCount = (client?: SiteAgentClient): number =>
  siteAgentMethods(client).length

export const siteAgentSendingTools = (client?: SiteAgentClient): string[] => {
  const held = new Set(
    DOCS_INDEX.scopes
      .filter((scope) => scope.access.includes(DASHBOARD_KEY_ACCESS.SENDING))
      .map((scope) => scope.id),
  )
  return siteAgentMethods(client).flatMap((method) =>
    method.tool && docsScopesOf(method).every((scope) => held.has(scope)) ? [method.tool] : [],
  )
}

export const SITE_AGENT_EFFECTS: Record<string, SiteAgentEffect> = {
  [DASHBOARD_EFFECTS.READ]: { icon: Eye, label: () => m['site.agentClient.effectRead']() },
  [DASHBOARD_EFFECTS.WRITE]: {
    icon: PencilSimple,
    label: () => m['site.agentClient.effectWrite'](),
  },
  [DASHBOARD_EFFECTS.SEND]: {
    icon: PaperPlaneTilt,
    label: () => m['site.agentClient.effectSend'](),
  },
  [DASHBOARD_EFFECTS.DESTROY]: { icon: Trash, label: () => m['site.agentClient.effectDestroy']() },
}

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

export const siteAgentPrompts = (client: SiteAgentClient): SiteAgentPrompt[] =>
  SITE_AGENT_PROMPTS.filter((prompt) => client.offers?.(prompt.method) ?? true).slice(
    0,
    SITE_AGENT_PROMPTS_SHOWN,
  )

export const siteAgentCall = (sample: string, client: SiteAgentClient): string =>
  sample.replace(SITE_AGENT_ADDRESS, siteAgentAddress(client))

export const siteAgentFacts = (client?: SiteAgentClient): HomepageFact[] => [
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['site.agentClient.factToolsTitle']({ count: siteAgentToolCount(client) }),
    line: () => m['site.agentClient.factToolsLine'](),
  },
  {
    id: 'address',
    icon: Globe,
    title: () => m['site.agentClient.factAddressTitle'](),
    line: () => m['site.agentClient.factAddressLine']({ address: siteAgentAddress(client) }),
  },
  siteAgentSignsIn(client)
    ? {
        id: 'sign-in',
        icon: SignIn,
        title: () => m['site.agentClient.factSignInTitle'](),
        line: () => m['site.agentClient.factSignInLine'](),
      }
    : {
        id: 'key',
        icon: Key,
        title: () => m['site.agentClient.factKeyTitle'](),
        line: () => m['site.agentClient.factKeyLine'](),
      },
  {
    id: 'json',
    icon: BracketsCurly,
    title: () => m['site.agentClient.factJsonTitle'](),
    line: () => m['site.agentClient.factJsonLine'](),
  },
]

export const SITE_AGENT_FACTS: HomepageFact[] = siteAgentFacts()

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

export const siteAgentSteps = (client: SiteAgentClient, name: string): SiteStep[] => {
  const ask: SiteStep = {
    id: SITE_AGENT_STEP_IDS.ASK,
    icon: ChatCircleText,
    title: () => m['site.agentClient.stepAskTitle'](),
    line: () => m['site.agentClient.stepAskLine']({ client: name }),
  }

  if (siteAgentSignsIn(client)) {
    return [
      {
        id: SITE_AGENT_STEP_IDS.SERVER,
        icon: PlugsConnected,
        title: () => m['site.agentClient.stepServerTitle'](),
        line: () => m['site.agentClient.stepServerLineSignIn']({ client: name }),
      },
      {
        id: SITE_AGENT_STEP_IDS.SIGN_IN,
        icon: SignIn,
        title: () => m['site.agentClient.stepSignInTitle'](),
        line: () => m['site.agentClient.stepSignInLine']({ client: name }),
      },
      ask,
    ]
  }

  return [
    {
      id: SITE_AGENT_STEP_IDS.KEY,
      icon: Key,
      title: () => m['site.agentClient.stepKeyTitle'](),
      line: () => m['site.agentClient.stepKeyLine']({ client: name }),
    },
    {
      id: SITE_AGENT_STEP_IDS.SERVER,
      icon: PlugsConnected,
      title: () => m['site.agentClient.stepServerTitle'](),
      line: () =>
        client.kind === SITE_AGENT_CLIENT_KINDS.LOCAL
          ? m['site.agentClient.stepServerLineLocal']({ client: name, address: SITE_AGENT_ADDRESS })
          : m['site.agentClient.stepServerLineHosted']({ client: name }),
    },
    ask,
  ]
}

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

export const siteAgentNotes = (client: SiteAgentClient, name: string): HomepageFact[] =>
  client.notes.map((note) => ({
    id: note.id,
    icon: note.icon,
    title: () => note.title(name),
    line: () => note.line(name),
  }))

export const siteAgentQuestions = (client: SiteAgentClient, name: string): FaqEntry[] => [
  {
    q: m['site.agentClient.questionSignIn']({ client: name, product: PRODUCT_NAME }),
    a: siteAgentSignsIn(client)
      ? m['site.agentClient.answerSignInOnce']({ client: name, product: PRODUCT_NAME })
      : m['site.agentClient.answerSignIn'](),
  },
  {
    q: m['site.agentClient.questionLimit'](),
    a: siteAgentSignsIn(client)
      ? m['site.agentClient.answerLimitSignIn']()
      : m['site.agentClient.answerLimit'](),
  },
  { q: m['site.agentClient.questionLogs'](), a: m['site.agentClient.answerLogs']({ client: name }) },
  { q: m['site.agentClient.questionCheck'](), a: m['site.agentClient.answerCheck']() },
  { q: m['site.agentClient.questionClose'](), a: m['site.agentClient.answerClose']() },
  {
    q: m['site.agentClient.questionHost']({ product: PRODUCT_NAME }),
    a:
      client.kind === SITE_AGENT_CLIENT_KINDS.LOCAL
        ? m['site.agentClient.answerHostLocal']({ client: name })
        : m['site.agentClient.answerHostHosted']({ client: name }),
  },
]

export const SITE_AGENTS_CALL_STEPS: SiteStep[] = [
  {
    id: SITE_AGENT_CALL_STEP_IDS.CALL,
    icon: PaperPlaneTilt,
    title: () => m['site.agents.callCallTitle'](),
    line: () => m['site.agents.callCallLine'](),
  },
  {
    id: SITE_AGENT_CALL_STEP_IDS.CHECK,
    icon: CheckCircle,
    title: () => m['site.agents.callCheckTitle'](),
    line: () => m['site.agents.callCheckLine'](),
  },
  {
    id: SITE_AGENT_CALL_STEP_IDS.ANSWER,
    icon: ArrowsClockwise,
    title: () => m['site.agents.callAnswerTitle'](),
    line: () => m['site.agents.callAnswerLine'](),
  },
]

export const SITE_AGENTS_CONTROLS: HomepageFact[] = [
  {
    id: 'sending',
    icon: PaperPlaneTilt,
    title: () => m['site.agents.controlSendingTitle'](),
    line: () =>
      m['site.agents.controlSendingLine']({
        count: siteAgentSendingTools().length,
        total: siteAgentToolCount(),
      }),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.agents.controlDomainTitle'](),
    line: () => m['site.agents.controlDomainLine'](),
  },
  {
    id: 'revoke',
    icon: Prohibit,
    title: () => m['site.agents.controlRevokeTitle'](),
    line: () => m['site.agents.controlRevokeLine'](),
  },
  {
    id: 'logs',
    icon: ListMagnifyingGlass,
    title: () => m['site.agents.controlLogsTitle'](),
    line: () => m['site.agents.controlLogsLine'](),
  },
]

export const SITE_AGENTS_KIND_MARKS: Record<string, ComponentType<ToneIconProps>> = {
  [SITE_AGENT_CLIENT_KINDS.LOCAL]: Terminal,
  [SITE_AGENT_CLIENT_KINDS.HOSTED]: CloudCheck,
}

export const SITE_AGENTS_KIND_LABELS: Record<string, () => string> = {
  [SITE_AGENT_CLIENT_KINDS.LOCAL]: () => m['site.agents.clientLocal'](),
  [SITE_AGENT_CLIENT_KINDS.HOSTED]: () => m['site.agents.clientHosted'](),
}

export const siteAgentsQuestions = (): FaqEntry[] => [
  { q: m['site.agents.questionSignIn'](), a: m['site.agents.answerSignIn']() },
  { q: m['site.agents.questionLimit'](), a: m['site.agents.answerLimit']() },
  { q: m['site.agents.questionLogs'](), a: m['site.agents.answerLogs']() },
  {
    q: m['site.agents.questionVersions'](),
    a: m['site.agents.answerVersions']({ versions: DASHBOARD_MCP_VERSIONS.join(', ') }),
  },
  {
    q: m['site.agents.questionHost']({ product: PRODUCT_NAME }),
    a: m['site.agents.answerHost'](),
  },
]
