import type {
  CliCommands,
  CliCompletionAction,
  CliConfig,
  CliErrorCodes,
  CliExits,
  CliFlags,
  CliKeySources,
  CliMcpClients,
  CliPageFields,
} from '#cli/types/interfaces/cli'

export type CliCommand = CliCommands[keyof CliCommands]

export type CliFlag = CliFlags[keyof CliFlags]

export type CliExit = CliExits[keyof CliExits]

export type CliErrorCode = CliErrorCodes[keyof CliErrorCodes]

export type CliKeySource = CliKeySources[keyof CliKeySources]

export type CliMcpClientId = CliMcpClients[keyof CliMcpClients]

export type CliPageField = CliPageFields[keyof CliPageFields]

export type CliConfigChange = (config: CliConfig) => CliConfig | null

export type CliCompletionGroup = {
  name: string
  actions: CliCompletionAction[]
}

export type CliProfileRow = {
  profile: string
  active: boolean
  workspace: string
  address: string
}

export type CliWhoami = {
  profile: string | null
  source: CliKeySource
  address: string
  kind: string | null
  workspace: string | null
  role: string | null
  email: string | null
}

export type CliLoginAnswer = {
  profile: string
  workspace: string | null
  address: string
  saved: string
  replaced: boolean
}

export type CliLogoutAnswer = {
  profile: string | null
  removed: boolean
  active: string | null
}

export type CliToolRow = {
  tool: string
  command: string
  title: string
  effect: string
}

export type CliClientRow = {
  client: string
  name: string
}

export type CliDryRun = {
  verb: string
  url: string
  body: unknown
}
