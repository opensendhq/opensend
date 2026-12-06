import { CLI_EXITS, CLI_FLAGS, CLI_ID_FIELD, CLI_INDENT, CLI_YES_ANSWERS } from '#cli/constants/cli'
import {
  CLI_NOT_CONFIRMED,
  cliConfirm,
  cliFlagNotNumber,
  cliNeedsYes,
  cliRedirected,
} from '#cli/constants/cli-copy'
import { has, lastOf } from '#cli/lib/args'
import { CliError, usageError } from '#cli/lib/failure'
import { printMethodHelp } from '#cli/lib/help'
import { inputOf } from '#cli/lib/input'
import { commandOf, kebabOf } from '#cli/lib/names'
import { printAnswer, printJson } from '#cli/lib/output'
import { everyPage, firstPageOf } from '#cli/lib/paging'
import { addressFor, called, sessionOf } from '#cli/lib/session'
import type { CliIo, CliParsed } from '#cli/types/interfaces/cli'
import type { CliDryRun } from '#cli/types/types/cli'
import { OPENSEND_EFFECTS } from '@open-send/sdk/constants/methods'
import { requestOf } from '@open-send/sdk/request'
import type { OpenSendMethod } from '@open-send/sdk/types/interfaces/client'

export const jsonOf = (io: CliIo, parsed: CliParsed): boolean =>
  has(parsed, CLI_FLAGS.JSON) || io.tty !== true

export const maxOf = (parsed: CliParsed): number => {
  const given = lastOf(parsed, CLI_FLAGS.MAX)
  if (given === undefined) return Number.POSITIVE_INFINITY
  const max = Number(given)
  if (!Number.isInteger(max) || max < 1) throw usageError(cliFlagNotNumber(kebabOf(CLI_FLAGS.MAX)))
  return max
}

export const dryRunOf = (
  address: string,
  method: OpenSendMethod,
  input: Record<string, unknown>,
): CliDryRun => {
  const request = requestOf(method, [input])
  return {
    verb: request.verb,
    url: `${address}${request.path}${request.query}`,
    body: request.body === null ? null : (JSON.parse(request.body) as unknown),
  }
}

export const printDryRun = (io: CliIo, dry: CliDryRun, json: boolean): void => {
  if (json) {
    printJson(io, dry)
    return
  }
  io.out(
    [
      `${dry.verb} ${dry.url}`,
      ...(dry.body === null ? [] : [JSON.stringify(dry.body, null, CLI_INDENT)]),
    ].join('\n'),
  )
}

export const confirmRemoval = async (
  io: CliIo,
  parsed: CliParsed,
  command: string,
  title: string,
  target: string,
): Promise<void> => {
  if (has(parsed, CLI_FLAGS.YES)) return
  if (!io.ask || has(parsed, CLI_FLAGS.NO_INPUT)) {
    throw new CliError(cliNeedsYes(command), CLI_EXITS.UNCONFIRMED)
  }
  const answer = await io.ask(cliConfirm(title, target))
  if (!CLI_YES_ANSWERS.includes(answer.trim().toLowerCase())) {
    throw new CliError(CLI_NOT_CONFIRMED, CLI_EXITS.UNCONFIRMED)
  }
}

export const runMethod = async (
  io: CliIo,
  method: OpenSendMethod,
  parsed: CliParsed,
): Promise<void> => {
  const json = jsonOf(io, parsed)
  if (has(parsed, CLI_FLAGS.HELP)) {
    printMethodHelp(io, method, has(parsed, CLI_FLAGS.JSON))
    return
  }
  const input = await inputOf(io, method, parsed)
  const paging = has(parsed, CLI_FLAGS.ALL) || lastOf(parsed, CLI_FLAGS.MAX) !== undefined
  const max = maxOf(parsed)
  if (has(parsed, CLI_FLAGS.DRY_RUN)) {
    const shown = paging ? firstPageOf(method, input) : input
    printDryRun(io, dryRunOf(await addressFor(io, parsed), method, shown), json)
    return
  }
  const session = await sessionOf(io, parsed)
  if (method.effect === OPENSEND_EFFECTS.DESTROY) {
    const target = input[CLI_ID_FIELD]
    await confirmRemoval(
      io,
      parsed,
      commandOf(method),
      method.title,
      typeof target === 'string' ? target : '',
    )
  }
  const call = (given: Record<string, unknown>): Promise<unknown> =>
    called(session.config, method, [given], cliRedirected)
  const answer = paging ? await everyPage(call, method, input, max) : await call(input)
  printAnswer(io, answer, json)
}
