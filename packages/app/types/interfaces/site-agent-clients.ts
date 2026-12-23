import type {
  SiteAgentClientId,
  SiteAgentClientKind,
  SiteAgentPass,
  SiteAgentWay,
} from '@/types/types/site-agent-clients'
import type { Icon } from '@phosphor-icons/react'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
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
  SIGN_IN: 'sign-in'
  ASK: 'ask'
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

export interface SiteAgentSetup {
  way: SiteAgentWay
  file?: string
  language?: Language
  code?: string
  steps?: (() => string)[]
  note?: () => string
}

export interface SiteAgentInstall {
  href: string
  label: () => string
  line: () => string
}

export interface SiteAgentNote {
  id: string
  icon: Icon
  title: (client: string) => string
  line: (client: string) => string
}

export interface SiteAgentClient {
  id: SiteAgentClientId
  kind: SiteAgentClientKind
  builder: boolean
  pass: SiteAgentPass
  docs: string
  checked?: string
  address?: string
  offers?: (method: string) => boolean
  install?: SiteAgentInstall
  setups: SiteAgentSetup[]
  notes: SiteAgentNote[]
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

export interface SiteAgentClientPromptsProps {
  client: SiteAgentClient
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
