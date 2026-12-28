import { CLI_ASK_METHOD, CLI_EXITS, CLI_FLAGS, CLI_YES_ANSWERS } from '#cli/constants/cli'
import {
  CLI_ASK_DONE,
  CLI_ASK_EMPTY,
  CLI_ASK_NOT_RUN,
  CLI_ASK_UNAVAILABLE,
  cliAskConfirm,
  cliAskNeedsYes,
  cliAskProposal,
  cliRedirected,
} from '#cli/constants/cli-copy'
import { has } from '#cli/lib/args'
import { CliError, usageError } from '#cli/lib/failure'
import { jsonOf } from '#cli/lib/methods'
import { cleanText, jsonText, printAnswer, printJson } from '#cli/lib/output'
import { called, sessionOf } from '#cli/lib/session'
import type { CliAskAnswer, CliAskProposal, CliIo, CliParsed } from '#cli/types/interfaces/cli'
import { DASHBOARD_ASK_ROLES } from '@repo/api/constants/dashboard-sets'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'

const yesOf = async (io: CliIo, parsed: CliParsed, title: string): Promise<boolean> => {
  if (has(parsed, CLI_FLAGS.YES)) return true
  const answer = io.ask ? await io.ask(cliAskConfirm(title)) : ''
  return CLI_YES_ANSWERS.includes(answer.trim().toLowerCase())
}

const runOf = (proposal: CliAskProposal): Record<string, unknown> =>
  proposal.batch
    ? { call: proposal.call, batch: proposal.batch }
    : { call: proposal.call, input: proposal.input }

const detailsOf = ({ batch, input, shown }: CliAskProposal): string =>
  jsonText(batch ?? { ...shown, ...input, ...shown })

export const ask = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const question = parsed.words.slice(1).join(' ').trim()
  if (!question) throw usageError(CLI_ASK_EMPTY)
  const method = OPENSEND_METHODS.find((one) => one.name === CLI_ASK_METHOD)
  if (!method) throw usageError(CLI_ASK_UNAVAILABLE)
  const json = jsonOf(io, parsed)
  const session = await sessionOf(io, parsed)
  const messages = [{ role: DASHBOARD_ASK_ROLES.USER, text: question }]
  const answer = (await called(session.config, method, [{ messages }], cliRedirected)) as CliAskAnswer
  const { proposal } = answer
  if (!json) {
    if (answer.text) io.out(cleanText(answer.text))
    if (proposal) io.out(cliAskProposal(proposal, detailsOf(proposal)))
  }
  if (!proposal) {
    if (json) printJson(io, answer)
    return
  }
  const asked = has(parsed, CLI_FLAGS.YES) || (io.ask !== undefined && !has(parsed, CLI_FLAGS.NO_INPUT))
  if (!asked) {
    if (json) printJson(io, answer)
    throw new CliError(cliAskNeedsYes(proposal.title), CLI_EXITS.UNCONFIRMED)
  }
  if (!(await yesOf(io, parsed, proposal.title))) {
    if (json) printJson(io, answer)
    io.err(CLI_ASK_NOT_RUN)
    return
  }
  const said = { role: DASHBOARD_ASK_ROLES.ASSISTANT, text: answer.text || proposal.title }
  const done = (await called(
    session.config,
    method,
    [{ messages: [...messages, said], run: runOf(proposal) }],
    cliRedirected,
  )) as CliAskAnswer
  if (json) {
    printJson(io, done)
    return
  }
  if (done.text) io.out(cleanText(done.text))
  if (done.result) printAnswer(io, done.result, false)
  else io.out(CLI_ASK_DONE)
}
