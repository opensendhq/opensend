#!/usr/bin/env bun
import {
  SERVER_COMMAND_ALIASES,
  SERVER_COMMANDS,
  SERVER_EXIT_FORCED,
  SERVER_EXIT_OK,
  SERVER_EXIT_SETTINGS,
  SERVER_EXIT_START,
  SERVER_LOG_LEVELS,
  SERVER_OWNER_NEEDS_EMAIL,
  SERVER_PASSWORD_STDIN_FLAG,
  SERVER_PASSWORDS_DIFFER,
  SERVER_UNKNOWN_COMMAND,
  SERVER_USAGE,
  SERVER_VERSION,
} from '#server/constants/server'
import { consoleSink, errorText, serverLog } from '#server/lib/log'
import {
  SERVER_SETUP_CODE_FLAG,
  SERVER_SETUP_DEFAULT_ROOT,
  SERVER_SETUP_ROOT_FLAG,
  SERVER_SETUP_URL_FLAG,
} from '#server/constants/server-setup'
import { printDocument } from '#server/lib/document-reader'
import { changePassword, hasAccount, makeOwner, shownOwner, turnOffTwoFactor } from '#server/lib/owner'
import { readPassword } from '#server/lib/password-prompt'
import { startServer } from '#server/lib/server'
import { readServerSettings } from '#server/lib/settings'
import { runSetup } from '#server/lib/setup'
import { remoteApi } from '#server/lib/smtp-api'
import { startSmtpRelay } from '#server/lib/smtp-relay'
import { readRelaySettings } from '#server/lib/smtp-settings'
import { hostname } from 'node:os'
import type {
  RunningServer,
  ServerCommandOutcome,
  ServerSettings,
} from '#server/types/interfaces/server'
import type { SmtpRelay } from '#server/types/interfaces/smtp'

const settingsOrExit = (): ServerSettings => {
  const { settings, problems } = readServerSettings(process.env)
  if (settings !== null) return settings
  consoleSink({ level: SERVER_LOG_LEVELS.ERROR, event: 'settings_invalid', fields: { problems } })
  process.exit(SERVER_EXIT_SETTINGS)
}

const said = (outcome: ServerCommandOutcome): never => {
  for (const line of outcome.lines) console.log(line)
  process.exit(outcome.done ? SERVER_EXIT_OK : SERVER_EXIT_SETTINGS)
}

const withPassword = async (
  email: string | undefined,
  flags: string[],
  act: (settings: ServerSettings, email: string, password: string) => Promise<ServerCommandOutcome>,
): Promise<never> => {
  if (!email) return said({ done: false, lines: [SERVER_OWNER_NEEDS_EMAIL] })
  const settings = settingsOrExit()
  const password = await readPassword(flags.includes(SERVER_PASSWORD_STDIN_FLAG))
  if (password === null) return said({ done: false, lines: [SERVER_PASSWORDS_DIFFER] })
  return said(await act(settings, email, password))
}

const launch = async (): Promise<RunningServer> => {
  const settings = settingsOrExit()
  try {
    return await startServer(settings)
  } catch (error) {
    consoleSink({
      level: SERVER_LOG_LEVELS.ERROR,
      event: 'start_failed',
      fields: { error: errorText(error) },
    })
    process.exit(SERVER_EXIT_START)
  }
}

const launchRelay = async (): Promise<SmtpRelay> => {
  const { settings, problems } = readRelaySettings(process.env)
  if (!settings) {
    consoleSink({ level: SERVER_LOG_LEVELS.ERROR, event: 'settings_invalid', fields: { problems } })
    process.exit(SERVER_EXIT_SETTINGS)
  }
  try {
    return await startSmtpRelay(settings.smtp, {
      name: hostname(),
      api: remoteApi(settings.apiUrl),
      log: serverLog(consoleSink),
    })
  } catch (error) {
    consoleSink({
      level: SERVER_LOG_LEVELS.ERROR,
      event: 'start_failed',
      fields: { error: errorText(error) },
    })
    process.exit(SERVER_EXIT_START)
  }
}

const [word = SERVER_COMMANDS.START, ...rest] = process.argv.slice(2)
const command = SERVER_COMMAND_ALIASES[word] ?? word
const flags = rest.filter((entry) => entry.startsWith('-'))
const target = rest.find((entry) => !entry.startsWith('-'))
const given = (flag: string): string | undefined =>
  rest.includes(flag) ? rest[rest.indexOf(flag) + 1] : undefined

if (command === SERVER_COMMANDS.READ_DOCUMENT) {
  process.exit((await printDocument(target ?? '')) ? SERVER_EXIT_OK : SERVER_EXIT_SETTINGS)
}
if (command === SERVER_COMMANDS.VERSION) said({ done: true, lines: [SERVER_VERSION] })
if (command === SERVER_COMMANDS.HELP) said({ done: true, lines: SERVER_USAGE })
if (command === SERVER_COMMANDS.SETUP) {
  said(
    runSetup(
      given(SERVER_SETUP_URL_FLAG),
      given(SERVER_SETUP_ROOT_FLAG) ?? SERVER_SETUP_DEFAULT_ROOT,
      given(SERVER_SETUP_CODE_FLAG),
    ),
  )
}
if (command === SERVER_COMMANDS.OWNER) {
  const settings = settingsOrExit()
  if (!target) said(await shownOwner(settings))
  if (target && (await hasAccount(settings, target))) said(await makeOwner(settings, target))
  await withPassword(target, flags, makeOwner)
}
if (command === SERVER_COMMANDS.PASSWORD) await withPassword(target, flags, changePassword)
if (command === SERVER_COMMANDS.TWO_FACTOR) {
  said(
    target
      ? await turnOffTwoFactor(settingsOrExit(), target)
      : { done: false, lines: [SERVER_OWNER_NEEDS_EMAIL] },
  )
}
if (command !== SERVER_COMMANDS.START && command !== SERVER_COMMANDS.RELAY) {
  said({ done: false, lines: [SERVER_UNKNOWN_COMMAND, ...SERVER_USAGE] })
}

const server = command === SERVER_COMMANDS.RELAY ? await launchRelay() : await launch()

let stopping = false

const stop = (): void => {
  if (stopping) process.exit(SERVER_EXIT_FORCED)
  stopping = true
  void server.stop().then(() => process.exit(SERVER_EXIT_OK))
}

process.on('SIGTERM', stop)
process.on('SIGINT', stop)
