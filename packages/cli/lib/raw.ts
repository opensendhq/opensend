import {
  CLI_API_COMMAND,
  CLI_COMMANDS,
  CLI_DELETE_VERB,
  CLI_FLAGS,
  CLI_HTTP_VERBS,
  CLI_PATH_MARK,
  CLI_QUERY_MARK,
  CLI_READ_VERB,
} from '#cli/constants/cli'
import { CLI_API_USAGE, cliBadVerb, cliTooManyWords } from '#cli/constants/cli-copy'
import { has } from '#cli/lib/args'
import { usageError } from '#cli/lib/failure'
import { wholeInputOf } from '#cli/lib/input'
import { confirmRemoval, dryRunOf, jsonOf, printDryRun } from '#cli/lib/methods'
import { printAnswer } from '#cli/lib/output'
import { addressFor, sessionOf } from '#cli/lib/session'
import type { CliIo, CliParsed } from '#cli/types/interfaces/cli'
import { OPENSEND_BODY_VERBS } from '@open-send/opensend/constants/client'
import { OPENSEND_EFFECTS } from '@open-send/opensend/constants/methods'
import { sent } from '@open-send/opensend/request'
import type { OpenSendMethod } from '@open-send/opensend/types/interfaces/client'

export const raw = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const [, given, written, extra] = parsed.words
  if (given === undefined || written === undefined || !written.startsWith(CLI_PATH_MARK)) {
    throw usageError(CLI_API_USAGE)
  }
  if (extra !== undefined) throw usageError(cliTooManyWords(CLI_API_COMMAND, extra))
  const verb = given.toUpperCase()
  if (!CLI_HTTP_VERBS.includes(verb)) throw usageError(cliBadVerb(given))
  const body = await wholeInputOf(io, parsed)
  const queried = !OPENSEND_BODY_VERBS.includes(verb)
  const cut = written.indexOf(CLI_QUERY_MARK)
  const path = queried && cut >= 0 ? written.slice(0, cut) : written
  const input =
    queried && cut >= 0
      ? { ...Object.fromEntries(new URLSearchParams(written.slice(cut + 1))), ...body }
      : body
  const method: OpenSendMethod = {
    name: path,
    namespace: CLI_COMMANDS.API,
    call: verb,
    verb,
    path,
    title: `${verb} ${path}`,
    description: '',
    effect: verb === CLI_READ_VERB ? OPENSEND_EFFECTS.READ : OPENSEND_EFFECTS.WRITE,
    tool: null,
    idOnly: false,
  }
  const json = jsonOf(io, parsed)
  if (has(parsed, CLI_FLAGS.DRY_RUN)) {
    printDryRun(io, dryRunOf(await addressFor(io, parsed), method, input), json)
    return
  }
  const session = await sessionOf(io, parsed)
  if (verb === CLI_DELETE_VERB) await confirmRemoval(io, parsed, CLI_API_COMMAND, method.title, '')
  printAnswer(io, await sent(session.config, method, [input]), json)
}
