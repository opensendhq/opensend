import {
  OPENSEND_ACCOUNT_METHOD,
  OPENSEND_ASK_KEY,
  OPENSEND_BIN,
  OPENSEND_COMMANDS,
  OPENSEND_HELP_FLAG,
  OPENSEND_INDENT,
  OPENSEND_KEY_FLAG,
  OPENSEND_KIND_HINTS,
  OPENSEND_LOGGED_OUT,
  OPENSEND_LOGIN_NEEDS,
  OPENSEND_NOT_SIGNED_IN,
  OPENSEND_URL_FLAG,
  OPENSEND_USAGE,
  opensendSaved,
  opensendUnknownAction,
  opensendUnknownGroup,
} from '#opensend/constants/cli'
import {
  OPENSEND_DEFAULT_URL,
  OPENSEND_ERROR_CODES,
  OPENSEND_ID_FIELD,
  OPENSEND_KEY_ENV,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_TRAILING_SLASHES,
  OPENSEND_URL_ENV,
} from '#opensend/constants/client'
import { OPENSEND_INPUTS } from '#opensend/constants/inputs.generated'
import { OPENSEND_METHODS } from '#opensend/constants/methods.generated'
import { kebabOf, parsedArgs } from '#opensend/lib/cli-args'
import { readConfig, removeConfig, writeConfig } from '#opensend/lib/cli-config'
import { inputOf } from '#opensend/lib/cli-input'
import { OpenSendError } from '#opensend/lib/errors'
import { sent } from '#opensend/lib/request'
import type {
  OpenSendAccount,
  OpenSendCliConfig,
  OpenSendCliIo,
  OpenSendParsedArgs,
} from '#opensend/types/interfaces/cli'
import type { OpenSendConfig, OpenSendMethod } from '#opensend/types/interfaces/client'

const wrong = (message: string, code: string): OpenSendError =>
  new OpenSendError(message, { status: null, code, type: null, requestId: null })

const shown = (value: unknown): string => JSON.stringify(value, null, OPENSEND_INDENT)

const settingsOf = async (io: OpenSendCliIo, given: OpenSendCliConfig = {}): Promise<OpenSendConfig> => {
  const saved = await readConfig(io)
  const apiKey = (given.apiKey ?? io.env[OPENSEND_KEY_ENV] ?? saved.apiKey ?? '').trim()
  const address = (given.baseUrl ?? io.env[OPENSEND_URL_ENV] ?? saved.baseUrl ?? '')
    .trim()
    .replace(OPENSEND_TRAILING_SLASHES, '')
  if (!apiKey) throw wrong(OPENSEND_NOT_SIGNED_IN, OPENSEND_ERROR_CODES.MISSING_KEY)
  return {
    apiKey,
    baseUrl: address || OPENSEND_DEFAULT_URL,
    fetch: io.fetch ?? ((input, init) => fetch(input, init)),
    timeoutMs: OPENSEND_TIMEOUT_MS,
  }
}

const methodNamed = (name: string): OpenSendMethod | undefined =>
  OPENSEND_METHODS.find((method) => method.name === name)

const whoOf = (account: unknown): string => {
  const held = account as OpenSendAccount
  return held.user?.email ?? held.kind ?? OPENSEND_BIN
}

const account = async (config: OpenSendConfig): Promise<unknown> => {
  const method = methodNamed(OPENSEND_ACCOUNT_METHOD)
  return method ? sent(config, method, []) : {}
}

const login = async (io: OpenSendCliIo, args: OpenSendParsedArgs): Promise<void> => {
  const given =
    args.flags[OPENSEND_KEY_FLAG]?.at(-1) ??
    io.env[OPENSEND_KEY_ENV] ??
    (io.ask ? await io.ask(OPENSEND_ASK_KEY) : '')
  const apiKey = given.trim()
  const baseUrl = (args.flags[OPENSEND_URL_FLAG]?.at(-1) ?? io.env[OPENSEND_URL_ENV] ?? '')
    .trim()
    .replace(OPENSEND_TRAILING_SLASHES, '')
  if (!apiKey) throw wrong(OPENSEND_LOGIN_NEEDS, OPENSEND_ERROR_CODES.MISSING_KEY)
  const kept = baseUrl ? { apiKey, baseUrl } : { apiKey }
  const who = whoOf(await account(await settingsOf(io, kept)))
  io.out(opensendSaved(who, await writeConfig(io, kept)))
}

const groupsOf = (): string[] => [
  ...new Set(OPENSEND_METHODS.map((method) => kebabOf(method.namespace))),
]

const listed = (methods: readonly OpenSendMethod[]): string[] => {
  const width = Math.max(...methods.map((method) => commandOf(method).length))
  return methods.map((method) => `  ${commandOf(method).padEnd(width)}  ${method.title}`)
}

const commandOf = (method: OpenSendMethod): string =>
  `${OPENSEND_BIN} ${kebabOf(method.namespace)} ${kebabOf(method.call)}`

const helpFor = (method: OpenSendMethod): string[] => {
  const fields = OPENSEND_INPUTS[method.name] ?? []
  const target = fields.some((field) => field.name === OPENSEND_ID_FIELD)
  const flags = fields
    .filter((field) => field.name !== OPENSEND_ID_FIELD)
    .map((field) =>
      `  --${kebabOf(field.name)} ${OPENSEND_KIND_HINTS[field.kind]}`.trimEnd().concat(
        field.required ? '  (needed)' : '',
      ),
    )
  return [
    `${method.title}`,
    '',
    `Usage: ${commandOf(method)}${target ? ' <id>' : ''}${flags.length > 0 ? ' [--flags]' : ''}`,
    ...(flags.length > 0 ? ['', ...flags] : []),
  ]
}

const called = async (io: OpenSendCliIo, args: OpenSendParsedArgs): Promise<void> => {
  const [group = '', action, target] = args.words
  const inGroup = OPENSEND_METHODS.filter(
    (method) => kebabOf(method.namespace) === group || method.namespace === group,
  )
  if (inGroup.length === 0) {
    throw wrong(opensendUnknownGroup(group), OPENSEND_ERROR_CODES.MISSING_PARAMETER)
  }
  if (!action) {
    io.out(listed(inGroup).join('\n'))
    return
  }
  const method = inGroup.find(
    (candidate) => kebabOf(candidate.call) === action || candidate.call === action,
  )
  if (!method) {
    throw wrong(opensendUnknownAction(group, action), OPENSEND_ERROR_CODES.MISSING_PARAMETER)
  }
  if (args.flags[OPENSEND_HELP_FLAG]) {
    io.out(helpFor(method).join('\n'))
    return
  }
  const input = inputOf(commandOf(method), OPENSEND_INPUTS[method.name] ?? [], args.flags)
  const answer = await sent(await settingsOf(io), method, [
    target === undefined ? input : { ...input, [OPENSEND_ID_FIELD]: target },
  ])
  io.out(shown(answer))
}

export const runCli = async (argv: readonly string[], io: OpenSendCliIo): Promise<number> => {
  const args = parsedArgs(argv)
  const [command] = args.words
  try {
    if (!command || command === OPENSEND_COMMANDS.HELP) {
      io.out([...OPENSEND_USAGE, '', `Groups: ${groupsOf().join(', ')}`].join('\n'))
    } else if (command === OPENSEND_COMMANDS.LOGIN) {
      await login(io, args)
    } else if (command === OPENSEND_COMMANDS.LOGOUT) {
      await removeConfig(io)
      io.out(OPENSEND_LOGGED_OUT)
    } else if (command === OPENSEND_COMMANDS.WHOAMI) {
      io.out(shown(await account(await settingsOf(io))))
    } else if (command === OPENSEND_COMMANDS.METHODS && args.words.length === 1) {
      io.out(listed(OPENSEND_METHODS).join('\n'))
    } else {
      await called(io, args)
    }
    return 0
  } catch (cause) {
    if (!(cause instanceof OpenSendError)) throw cause
    io.err(`${cause.code}: ${cause.message}`)
    return 1
  }
}
