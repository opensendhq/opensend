import {
  CLI_FLAG_COLUMN,
  CLI_FLAG_MARK,
  CLI_KIND_HINTS,
  CLI_SPACES,
  CLI_TABLE_SPACER,
  CLI_VERSION,
  CLI_WRAP_MAX,
} from '#cli/constants/cli'
import {
  CLI_DESTROY_NOTE,
  CLI_FLAGS_HEADING,
  CLI_METHOD_FOOT,
  CLI_NEEDED_MARK,
  cliGroupFoot,
  cliGroupUsage,
  cliMethodDocs,
  cliMethodRequest,
  cliMethodUsage,
  cliTopUsage,
} from '#cli/constants/cli-copy'
import {
  actionOf,
  commandMethods,
  commandOf,
  fieldsOf,
  groupOf,
  groupsOf,
  kebabOf,
  paramsOf,
} from '#cli/lib/names'
import { printJson, widthOf } from '#cli/lib/output'
import type {
  CliCommandSummary,
  CliGroupHelp,
  CliIo,
  CliMethodHelp,
  CliTopHelp,
} from '#cli/types/interfaces/cli'
import { OPENSEND_EFFECTS } from '@open-send/sdk/constants/methods'
import type { OpenSendMethod } from '@open-send/sdk/types/interfaces/client'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath, openApiPath } from '@repo/api/constants/paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'

export const wrapped = (text: string, width: number, indent: string = ''): string[] => {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(CLI_SPACES)) {
    if (!word) continue
    if (line && indent.length + line.length + 1 + word.length > width) {
      lines.push(`${indent}${line}`)
      line = word
      continue
    }
    line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(`${indent}${line}`)
  return lines
}

const helpWidthOf = (io: CliIo): number => Math.min(widthOf(io), CLI_WRAP_MAX)

export const summaryOf = (method: OpenSendMethod): CliCommandSummary => ({
  command: commandOf(method),
  title: method.title,
  effect: method.effect,
  tool: method.tool,
})

const requestLineOf = (method: OpenSendMethod): string =>
  `${method.verb} ${openApiPath(method.path)}`

const docsPageOf = (method: OpenSendMethod): string => {
  const page = fillPath(APP_PATHS.DOCS_CLI_METHOD, {
    resource: groupOf(method),
    method: method.call,
  })
  return `${PRODUCT_SITE_URL}${page}`
}

export const methodHelpOf = (method: OpenSendMethod): CliMethodHelp => {
  const params = paramsOf(method)
  return {
    ...summaryOf(method),
    description: method.description,
    request: requestLineOf(method),
    docs: docsPageOf(method),
    arguments: params.map(kebabOf),
    flags: fieldsOf(method)
      .filter((field) => !params.includes(field.name))
      .map((field) => ({
        flag: `${CLI_FLAG_MARK}${kebabOf(field.name)}`,
        kind: field.kind,
        required: field.required,
        description: field.description,
      })),
  }
}

const flagLines = (help: CliMethodHelp, width: number): string[] => {
  const lefts = help.flags.map(
    (flag) =>
      `${`${flag.flag} ${CLI_KIND_HINTS[flag.kind]}`.trimEnd()}${flag.required ? CLI_NEEDED_MARK : ''}`,
  )
  const column = Math.min(Math.max(0, ...lefts.map((left) => left.length)), CLI_FLAG_COLUMN)
  const start = CLI_TABLE_SPACER.length * 2 + column
  const indent = ' '.repeat(start)
  return help.flags.flatMap((flag, index) => {
    const left = `${CLI_TABLE_SPACER}${(lefts[index] ?? '').padEnd(column)}${CLI_TABLE_SPACER}`
    const body = wrapped(flag.description, width, indent)
    if (left.length > start) return [left.trimEnd(), ...body]
    const [first = '', ...rest] = body
    return [`${left}${first.trimStart()}`.trimEnd(), ...rest]
  })
}

const requestLines = (help: CliMethodHelp, width: number): string[] => {
  const parts = [cliMethodRequest(help.request), cliMethodDocs(help.docs)]
  const line = parts.join(' ')
  return line.length <= width ? [line] : parts
}

export const printMethodHelp = (io: CliIo, method: OpenSendMethod, json: boolean): void => {
  const help = methodHelpOf(method)
  if (json) {
    printJson(io, help)
    return
  }
  const width = helpWidthOf(io)
  io.out(
    [
      help.title,
      '',
      ...wrapped(help.description, width),
      '',
      cliMethodUsage(help.command, help.arguments, help.flags.length > 0),
      ...(help.flags.length > 0 ? ['', CLI_FLAGS_HEADING, ...flagLines(help, width)] : []),
      '',
      ...(help.effect === OPENSEND_EFFECTS.DESTROY ? [CLI_DESTROY_NOTE] : []),
      ...requestLines(help, width),
      CLI_METHOD_FOOT,
    ].join('\n'),
  )
}

export const printGroupHelp = (
  io: CliIo,
  group: string,
  methods: readonly OpenSendMethod[],
  json: boolean,
): void => {
  const help: CliGroupHelp = { group, commands: methods.map(summaryOf) }
  if (json) {
    printJson(io, help)
    return
  }
  const pad = Math.max(0, ...methods.map((method) => actionOf(method).length))
  const [first] = methods
  io.out(
    [
      ...cliGroupUsage(group),
      ...methods.map(
        (method) => `${CLI_TABLE_SPACER}${actionOf(method).padEnd(pad)}${CLI_TABLE_SPACER}${method.title}`,
      ),
      ...(first ? cliGroupFoot(group, actionOf(first)) : []),
    ].join('\n'),
  )
}

export const topUsageText = (width: number): string =>
  cliTopUsage(
    wrapped(groupsOf().join(', '), Math.min(width, CLI_WRAP_MAX), CLI_TABLE_SPACER).join('\n'),
  ).join('\n')

export const printTopHelp = (io: CliIo, json: boolean): void => {
  const groups = groupsOf()
  if (json) {
    const help: CliTopHelp = {
      version: CLI_VERSION,
      groups,
      commands: commandMethods().map(summaryOf),
    }
    printJson(io, help)
    return
  }
  io.out(topUsageText(widthOf(io)))
}

export const printCommands = (io: CliIo, json: boolean): void => {
  const methods = commandMethods()
  if (json) {
    printJson(io, methods.map(summaryOf))
    return
  }
  const pad = Math.max(0, ...methods.map((method) => commandOf(method).length))
  io.out(
    methods
      .map((method) => `${commandOf(method).padEnd(pad)}${CLI_TABLE_SPACER}${method.title}`)
      .join('\n'),
  )
}
