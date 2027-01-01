import {
  AGENT_INSTALL_ADDRESS,
  AGENT_INSTALL_CHATGPT_ADDRESS,
  AGENT_INSTALL_CHATGPT_URL,
  AGENT_INSTALL_CLAUDE_URL,
} from '@/constants/agent-installs'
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
  SiteAgentPasses,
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
  CheckCircle,
  CloudCheck,
  Eye,
  FileCode,
  Globe,
  Key,
  ListMagnifyingGlass,
  PaperPlaneTilt,
  PencilSimple,
  Prohibit,
  Terminal,
  Trash,
  Wrench,
} from '@phosphor-icons/react'
import { isChatgptTool } from '@repo/api/constants/chatgpt-tools'
import { DASHBOARD_MCP_VERSIONS } from '@repo/api/constants/dashboard'
import { DASHBOARD_SANDBOX_DOMAIN } from '@repo/api/constants/dashboard-sandbox'
import { DASHBOARD_EFFECTS, DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_KEY_PREFIX, PRODUCT_NAME, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import type { DashboardOauthParty } from '@repo/api/types/interfaces/dashboard-oauth'
import { m } from '@repo/messages/paraglide/messages'
import { TOKEN_KINDS } from '@repo/ui/constants/docs'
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
  CHECK: 'check',
  SIGN_IN: 'sign-in',
  ASK: 'ask',
}

export const SITE_AGENT_CALL_STEP_IDS: SiteAgentCallStepIds = {
  CALL: 'call',
  CHECK: 'check',
  ANSWER: 'answer',
}

export const SITE_AGENT_CHECKED: string = '2027-01-01'

export const SITE_AGENT_JSON_INDENT: number = 2

export const SITE_AGENT_ASKS_ODD_CLASS: string =
  'lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3'

export const SITE_AGENT_ASKS_EVEN_CLASS: string = 'lg:[&>li]:col-span-3'

export const SITE_AGENT_ASKS_THIRDS_CLASS: string = 'lg:[&>li]:col-span-2'

export const SITE_AGENT_ASKS_IN_ROW: number = 3

export const siteAgentAsksClass = (count: number): string => {
  if (count % SITE_AGENT_ASKS_IN_ROW === 0) return SITE_AGENT_ASKS_THIRDS_CLASS
  return count % 2 ? SITE_AGENT_ASKS_ODD_CLASS : SITE_AGENT_ASKS_EVEN_CLASS
}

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

export const SITE_AGENT_TEST_ADDRESS: string = `delivered@${DASHBOARD_SANDBOX_DOMAIN}`

export const siteAgentJson = (value: Record<string, unknown>): string =>
  JSON.stringify(value, null, SITE_AGENT_JSON_INDENT)

const entryOf = (server: Record<string, unknown>): string =>
  siteAgentJson({ mcpServers: { [SITE_AGENT_SERVER]: server } })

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

export const SITE_AGENT_CLIENTS: Record<SiteAgentClientId, SiteAgentClient> = {
  [SITE_AGENT_CLIENT_IDS.CLAUDE]: {
    id: SITE_AGENT_CLIENT_IDS.CLAUDE,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.SIGN_IN,
    docs: 'https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp',
    install: {
      href: AGENT_INSTALL_CLAUDE_URL,
      label: () => m['site.agentClient.installClaude'](),
      line: () => m['site.agentClient.installClaudeLine']({ address: SITE_AGENT_ADDRESS }),
    },
  },
  [SITE_AGENT_CLIENT_IDS.CHATGPT]: {
    id: SITE_AGENT_CLIENT_IDS.CHATGPT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.SIGN_IN,
    docs: 'https://help.openai.com/articles/12584461',
    address: AGENT_INSTALL_CHATGPT_ADDRESS,
    mention: `@${PRODUCT_NAME} `,
    offers: isChatgptTool,
    install: {
      href: AGENT_INSTALL_CHATGPT_URL,
      label: () => m['site.agentClient.installChatgpt'](),
      line: () => m['site.agentClient.installChatgptLine'](),
    },
  },
  [SITE_AGENT_CLIENT_IDS.CLAUDE_CODE]: {
    id: SITE_AGENT_CLIENT_IDS.CLAUDE_CODE,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://code.claude.com/docs/en/mcp',
  },
  [SITE_AGENT_CLIENT_IDS.CURSOR]: {
    id: SITE_AGENT_CLIENT_IDS.CURSOR,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://docs.grok.com/build/agents-window/mcp',
  },
  [SITE_AGENT_CLIENT_IDS.CODEX]: {
    id: SITE_AGENT_CLIENT_IDS.CODEX,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://learn.chatgpt.com/docs/extend/mcp?surface=cli',
  },
  [SITE_AGENT_CLIENT_IDS.GITHUB_COPILOT]: {
    id: SITE_AGENT_CLIENT_IDS.GITHUB_COPILOT,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://code.visualstudio.com/docs/agents/reference/mcp-configuration',
  },
  [SITE_AGENT_CLIENT_IDS.GEMINI_CLI]: {
    id: SITE_AGENT_CLIENT_IDS.GEMINI_CLI,
    kind: SITE_AGENT_CLIENT_KINDS.LOCAL,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md',
  },
  [SITE_AGENT_CLIENT_IDS.V0]: {
    id: SITE_AGENT_CLIENT_IDS.V0,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://v0.app/docs/MCP',
    builder: true,
  },
  [SITE_AGENT_CLIENT_IDS.BOLT]: {
    id: SITE_AGENT_CLIENT_IDS.BOLT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://support.bolt.new/integrations/mcp',
    builder: true,
  },
  [SITE_AGENT_CLIENT_IDS.LOVABLE]: {
    id: SITE_AGENT_CLIENT_IDS.LOVABLE,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.KEY,
    docs: 'https://docs.lovable.dev/integrations/custom-mcp',
    builder: true,
  },
  [SITE_AGENT_CLIENT_IDS.REPLIT]: {
    id: SITE_AGENT_CLIENT_IDS.REPLIT,
    kind: SITE_AGENT_CLIENT_KINDS.HOSTED,
    pass: SITE_AGENT_PASSES.HEADER,
    docs: 'https://docs.replit.com/teams/connectors/custom-connectors',
    builder: true,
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

export const SITE_AGENT_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['site.agentClient.factToolsTitle']({ count: siteAgentToolCount() }),
    line: () => m['site.agentClient.factToolsLine'](),
  },
  {
    id: 'address',
    icon: Globe,
    title: () => m['site.agentClient.factAddressTitle'](),
    line: () => m['site.agentClient.factAddressLine']({ address: SITE_AGENT_ADDRESS }),
  },
  {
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
