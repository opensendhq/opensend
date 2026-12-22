import {
  DASHBOARD_CLI_COLUMNS,
  DASHBOARD_CLI_EXIT_ECHO,
  DASHBOARD_CLI_HOME_PREFIX,
  DASHBOARD_CLI_PRINTED_REQUEST_ID,
  DASHBOARD_CLI_REQUEST_ID,
  DASHBOARD_CLI_SERVER_URL,
  DASHBOARD_CLI_SESSIONS,
  DASHBOARD_CLI_SIGN_INS,
} from '#api/constants/dashboard-cli-sessions'
import { DASHBOARD_DOCS_API_URL } from '#api/constants/dashboard-docs-world'
import { docsWorld } from '#api/testing/docs-world'
import type { DashboardCliPrint } from '#api/types/interfaces/dashboard-cli-sessions'
import { runCli } from '@open-send/cli/run'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const wordsOf = (typed: string): string[] => {
  const [name = '', ...rest] = typed.split(' ')
  const shell = Bun.spawnSync({
    cmd: ['sh', '-c', `${name}() { printf '%s\\0' "$@"; }\n${name} ${rest.join(' ')}`],
  })
  return shell.stdout.toString().split('\0').slice(0, -1)
}

export const cliSessionsRun = async (): Promise<Record<string, DashboardCliPrint>> => {
  const home = mkdtempSync(join(tmpdir(), DASHBOARD_CLI_HOME_PREFIX))

  const run = async (words: string[], columns: number): Promise<DashboardCliPrint> => {
    const world = await docsWorld()
    const said: string[] = []
    const exit = await runCli(words, {
      out: (text) => void said.push(text),
      err: (text) => void said.push(text),
      env: {},
      home,
      fetch: (input, init) =>
        world.through(false)(
          String(input).replace(DASHBOARD_CLI_SERVER_URL, DASHBOARD_DOCS_API_URL),
          init,
        ),
      tty: true,
      columns,
      askSecret: async () => world.key,
    })
    const printed = said
      .join('\n')
      .replace(DASHBOARD_CLI_REQUEST_ID, DASHBOARD_CLI_PRINTED_REQUEST_ID)
      .trimEnd()
    return { typed: words.join(' '), printed, exit }
  }

  try {
    for (const words of DASHBOARD_CLI_SIGN_INS) await run(words, DASHBOARD_CLI_COLUMNS)
    const prints: Record<string, DashboardCliPrint> = {}
    for (const { id, typed, columns, exit } of DASHBOARD_CLI_SESSIONS) {
      const print = await run(wordsOf(typed), columns)
      prints[id] = exit
        ? {
            typed: `${typed}${DASHBOARD_CLI_EXIT_ECHO}`,
            printed: `${print.printed}\n${print.exit}`,
            exit: print.exit,
          }
        : { ...print, typed }
    }
    return prints
  } finally {
    rmSync(home, { recursive: true, force: true })
  }
}
