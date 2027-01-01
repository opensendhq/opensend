import type {
  SiteAgentClientId,
  SiteAgentClientKind,
  SiteAgentPass,
  SiteAgentQuestionId,
  SiteAgentWay,
} from '@/types/types/site-agent-clients'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { Language } from '@repo/ui/types/types/docs'
import type { ComponentType } from 'react'

export interface SiteAgentClientIds {
  CLAUDE: 'claude'
  CHATGPT: 'chatgpt'
  CLAUDE_CODE: 'claude-code'
  CURSOR: 'cursor'
  CODEX: 'codex'
  GITHUB_COPILOT: 'github-copilot'
  GEMINI_CLI: 'gemini-cli'
  V0: 'v0'
  BOLT: 'bolt'
  LOVABLE: 'lovable'
  REPLIT: 'replit'
}

export interface SiteAgentClientKinds {
  LOCAL: 'local'
  HOSTED: 'hosted'
}

export interface SiteAgentPasses {
  HEADER: 'header'
  KEY: 'key'
  SIGN_IN: 'sign-in'
}

export interface SiteAgentWays {
  COMMAND: 'command'
  FILE: 'file'
  APP: 'app'
}

export interface SiteAgentStepIds {
  KEY: 'key'
  SERVER: 'server'
  CHECK: 'check'
  SIGN_IN: 'sign-in'
  ASK: 'ask'
}

export interface SiteAgentQuestionIds {
  SIGN_IN: 'sign-in'
  LIMIT: 'limit'
  LOGS: 'logs'
  CHECK: 'check'
  CLOSE: 'close'
  HOST: 'host'
}

export interface SiteAgentValueIds {
  ADDRESS: 'address'
  HEADER: 'header'
  TOKEN: 'token'
  KEY: 'key'
  SIGN_IN: 'sign-in'
}

export interface SiteAgentCallStepIds {
  CALL: 'call'
  CHECK: 'check'
  ANSWER: 'answer'
}

export interface SiteAgentHeading {
  lead: () => string
  rest: () => string
}

export interface SiteAgentFigure {
  caption?: () => string
  file?: string
  language?: Language
  code?: string
  prompt?: () => string
  steps?: (() => string)[]
  note?: () => string
}

export interface SiteAgentSetup extends SiteAgentFigure {
  way: SiteAgentWay
}

export interface SiteAgentPart extends SiteAgentHeading {
  figure: SiteAgentFigure
  facts: HomepageFact[]
}

export interface SiteAgentPromptList extends SiteAgentHeading {
  items: SiteAgentPrompt[]
}

export interface SiteAgentExtra extends SiteAgentHeading {
  icon: ComponentType<ToneIconProps>
  label: () => string
  prompt?: () => string
  facts: HomepageFact[]
}

export interface SiteAgentQuestion {
  q: () => string
  a: () => string
}

export interface SiteAgentSharedQuestion extends FaqEntry {
  id: SiteAgentQuestionId
}

export interface SiteAgentGuide {
  hero: SiteAgentHeading
  facts: HomepageFact[]
  setup: SiteAgentHeading
  setups: SiteAgentSetup[]
  steps: SiteStep[]
  check?: SiteAgentFigure
  control: SiteAgentPart
  prompts: SiteAgentPromptList
  extra?: SiteAgentExtra
  trouble: SiteAgentPart
  questions: SiteAgentQuestion[]
  answers?: SiteAgentQuestionId[]
}

export interface SiteAgentInstall {
  href: string
  label: () => string
  line: () => string
}

export interface SiteAgentClient {
  id: SiteAgentClientId
  kind: SiteAgentClientKind
  pass: SiteAgentPass
  docs: string
  address?: string
  builder?: boolean
  mention?: string
  offers?: (method: string) => boolean
  install?: SiteAgentInstall
}

export interface SiteAgentPrompt {
  id: string
  method: string
  prompt: () => string
  line: () => string
}

export interface SiteAgentTool {
  resource: string
  call: string
  title: string
  tool: string
  effect: string
}

export interface SiteAgentEffect {
  icon: ComponentType<ToneIconProps>
  label: () => string
}

export interface SiteAgentClientPartProps {
  client: SiteAgentClient
  name: string
}

export interface SiteAgentClientInstallProps {
  install: SiteAgentInstall
}

export interface SiteAgentClientValuesProps extends SiteAgentClientPartProps {
  icon: ComponentType<ToneIconProps>
  mark?: string
}

export interface SiteAgentClientStepsProps {
  steps: (() => string)[]
  label: string
}

export interface SiteAgentClientFigureProps {
  figure: SiteAgentFigure
  name: string
}

export interface SiteAgentClientWaysProps extends SiteAgentClientPartProps {
  setups: SiteAgentSetup[]
}

export interface SiteAgentClientMoreAsksProps extends SiteAgentClientPartProps {
  own: SiteAgentPrompt[]
}

export interface SiteAgentClientAsksProps {
  items: SiteAgentPrompt[]
}

export interface SiteAgentClientProps {
  guide: SiteAgentGuide
}

export interface SiteAgentClientPageProps extends SiteAgentClientPartProps {
  guide: SiteAgentGuide
}
