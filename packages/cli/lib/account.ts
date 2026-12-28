import {
  CLI_ACCOUNT_METHOD,
  CLI_COMMANDS,
  CLI_DEFAULT_PROFILE,
  CLI_FLAGS,
  CLI_PROFILE_ACTIONS,
  CLI_PROFILE_COLUMNS,
  CLI_PROFILE_NAME,
} from '#cli/constants/cli'
import {
  CLI_ASK_KEY,
  CLI_KEY_EMPTY,
  CLI_LOGIN_NEEDS_KEY,
  CLI_LOGIN_NEEDS_TERMINAL,
  CLI_NO_PROFILES,
  CLI_PROFILE_USE_NEEDS,
  CLI_SIGNED_OUT_ALL,
  cliKeyHint,
  cliLoginRedirected,
  cliNoProfile,
  cliProfileNameBad,
  cliProfileUsed,
  cliRedirected,
  cliReplaced,
  cliSignedIn,
  cliSignedOut,
  cliSignedOutTo,
  cliUnknownAction,
} from '#cli/constants/cli-copy'
import { has, lastOf } from '#cli/lib/args'
import { profileNamed, readConfig, updateConfig } from '#cli/lib/config'
import { usageError } from '#cli/lib/failure'
import { jsonOf } from '#cli/lib/methods'
import { cleanText, printJson, recordLines, tableOf, widthOf } from '#cli/lib/output'
import {
  addressOf,
  called,
  checkedAddress,
  checkedKey,
  keysPageOf,
  sessionOf,
  settingsOf,
} from '#cli/lib/session'
import { browserSignIn } from '#cli/lib/sign-in'
import { isRecord } from '#cli/lib/values'
import type {
  CliAccount,
  CliAccountWorkspace,
  CliConfig,
  CliIo,
  CliParsed,
  CliProfile,
} from '#cli/types/interfaces/cli'
import type {
  CliLoginAnswer,
  CliLogoutAnswer,
  CliProfileRow,
  CliWhoami,
} from '#cli/types/types/cli'
import { OPENSEND_DEFAULT_URL, OPENSEND_URL_ENV } from '@open-send/sdk/constants/client'
import { OPENSEND_METHODS } from '@open-send/sdk/constants/methods.generated'
import type { OpenSendConfig } from '@open-send/sdk/types/interfaces/client'

const accountOf = async (
  config: OpenSendConfig,
  redirectLine: (address: string) => string,
): Promise<CliAccount> => {
  const method = OPENSEND_METHODS.find((candidate) => candidate.name === CLI_ACCOUNT_METHOD)
  if (!method) return {}
  const answer = await called(config, method, [], redirectLine)
  return isRecord(answer) ? (answer as CliAccount) : {}
}

const currentOf = (account: CliAccount): CliAccountWorkspace | undefined =>
  account.workspaces?.find((workspace) => workspace.current === true) ?? account.workspaces?.[0]

const pastedKey = async (io: CliIo, parsed: CliParsed, address: string): Promise<string> => {
  const ask = io.askSecret ?? io.ask
  if (ask && !has(parsed, CLI_FLAGS.NO_INPUT)) {
    io.err(cliKeyHint(keysPageOf(address)))
    return ask(CLI_ASK_KEY)
  }
  if (!io.read) throw usageError(CLI_LOGIN_NEEDS_KEY)
  return io.read()
}

const signedInWith = async <Kept>(
  io: CliIo,
  parsed: CliParsed,
  address: string,
  keep: (key: string) => Promise<Kept>,
): Promise<Kept> => {
  if (has(parsed, CLI_FLAGS.WITH_TOKEN)) return keep(await pastedKey(io, parsed, address))
  if ((!io.ask && !has(parsed, CLI_FLAGS.NO_BROWSER)) || has(parsed, CLI_FLAGS.NO_INPUT)) {
    throw usageError(CLI_LOGIN_NEEDS_TERMINAL)
  }
  return browserSignIn(io, parsed, address, settingsOf(io, '', address).fetch, keep)
}

const checkedName = (name: string): string => {
  if (!CLI_PROFILE_NAME.test(name)) throw usageError(cliProfileNameBad(name))
  return name
}

const savedLogin = async (
  io: CliIo,
  name: string,
  address: string,
  given: string,
): Promise<CliLoginAnswer> => {
  const apiKey = given.trim()
  if (!apiKey) throw usageError(CLI_KEY_EMPTY)
  checkedKey(apiKey)
  const account = await accountOf(settingsOf(io, apiKey, address), cliLoginRedirected)
  const workspace = currentOf(account)?.name ?? null
  const profile: CliProfile = {
    apiKey,
    ...(address === OPENSEND_DEFAULT_URL ? {} : { baseUrl: address }),
    ...(workspace === null ? {} : { workspace }),
  }
  const held: boolean[] = []
  const saved = await updateConfig(io, (config) => {
    held.push(profileNamed(config, name) !== undefined)
    return { active: name, profiles: { ...config.profiles, [name]: profile } }
  })
  return { profile: name, workspace, address, saved, replaced: held[0] === true }
}

export const login = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const name = checkedName(lastOf(parsed, CLI_FLAGS.PROFILE) ?? CLI_DEFAULT_PROFILE)
  const address = checkedAddress(
    addressOf(lastOf(parsed, CLI_FLAGS.API_URL) ?? io.env[OPENSEND_URL_ENV]),
  )
  const answer = await signedInWith(io, parsed, address, (key) => savedLogin(io, name, address, key))
  if (jsonOf(io, parsed)) {
    printJson(io, answer)
    return
  }
  if (answer.replaced) io.err(cliReplaced(name))
  const { workspace, saved } = answer
  io.out(cliSignedIn(workspace === null ? null : cleanText(workspace), name, saved))
}

const withoutProfile = (config: CliConfig, name: string): CliConfig => {
  const profiles = Object.fromEntries(
    Object.entries(config.profiles).filter(([key]) => key !== name),
  )
  const [next] = Object.keys(profiles)
  const active = config.active === name ? next : config.active
  return { ...(active === undefined ? {} : { active }), profiles }
}

export const logout = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const json = jsonOf(io, parsed)
  if (has(parsed, CLI_FLAGS.ALL)) {
    await updateConfig(io, null)
    const answer: CliLogoutAnswer = { profile: null, removed: true, active: null }
    if (json) printJson(io, answer)
    else io.out(CLI_SIGNED_OUT_ALL)
    return
  }
  const named: string[] = []
  const left: CliConfig[] = []
  await updateConfig(io, (config) => {
    const name = lastOf(parsed, CLI_FLAGS.PROFILE) ?? config.active
    if (name === undefined) throw usageError(CLI_NO_PROFILES)
    if (!profileNamed(config, name)) throw usageError(cliNoProfile(name))
    const after = withoutProfile(config, name)
    named.push(name)
    left.push(after)
    return after
  })
  const name = named[0] ?? ''
  const active = left[0]?.active ?? null
  const answer: CliLogoutAnswer = { profile: name, removed: true, active }
  if (json) printJson(io, answer)
  else io.out(active === null ? cliSignedOut(name) : cliSignedOutTo(name, active))
}

export const whoami = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const session = await sessionOf(io, parsed)
  const account = await accountOf(session.config, cliRedirected)
  const workspace = currentOf(account)
  const answer: CliWhoami = {
    profile: session.profile,
    source: session.source,
    address: session.config.baseUrl,
    kind: account.kind ?? null,
    workspace: workspace?.name ?? null,
    role: workspace?.role ?? null,
    email: account.user?.email ?? null,
  }
  if (jsonOf(io, parsed)) printJson(io, answer)
  else io.out(recordLines(answer, widthOf(io)).join('\n'))
}

const rowOf = (profile: string, saved: CliProfile, active: string | undefined): CliProfileRow => ({
  profile,
  active: profile === active,
  workspace: saved.workspace ?? '',
  address: addressOf(saved.baseUrl),
})

export const profiles = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const [, action = CLI_PROFILE_ACTIONS.LIST, name] = parsed.words
  const json = jsonOf(io, parsed)
  if (action === CLI_PROFILE_ACTIONS.LIST) {
    const config = await readConfig(io)
    const rows = Object.entries(config.profiles).map(([profile, saved]) =>
      rowOf(profile, saved, config.active),
    )
    if (json) printJson(io, rows)
    else if (rows.length === 0) io.err(CLI_NO_PROFILES)
    else io.out(tableOf(rows, CLI_PROFILE_COLUMNS, widthOf(io)).join('\n'))
    return
  }
  if (action !== CLI_PROFILE_ACTIONS.USE) {
    throw usageError(cliUnknownAction(CLI_COMMANDS.PROFILE, action))
  }
  if (name === undefined) throw usageError(CLI_PROFILE_USE_NEEDS)
  const chosen: CliProfile[] = []
  await updateConfig(io, (config) => {
    const saved = profileNamed(config, name)
    if (!saved) throw usageError(cliNoProfile(name))
    chosen.push(saved)
    return { ...config, active: name }
  })
  const [saved] = chosen
  if (json && saved) printJson(io, rowOf(name, saved, name))
  else io.out(cliProfileUsed(name))
}
