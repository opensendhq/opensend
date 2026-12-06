import { CLI_DEFAULT_OPENER, CLI_EXITS, CLI_OPENERS, CLI_PIPE_CLOSED } from '#cli/constants/cli'
import { asking, askingSecret } from '#cli/lib/prompt'
import { runCli } from '#cli/lib/run'
import { spawn } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { homedir, hostname, tmpdir } from 'node:os'
import { createInterface } from 'node:readline'

const interrupted = (): never => {
  process.stderr.write('\n')
  process.exit(CLI_EXITS.INTERRUPTED)
}

const read = async (): Promise<string> => {
  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
  }
  return Buffer.concat(chunks).toString('utf8')
}

const lines = (): AsyncIterable<string> =>
  createInterface({ input: process.stdin, crlfDelay: Number.POSITIVE_INFINITY })

const openUrl = (url: string): Promise<boolean> =>
  new Promise((resolve) => {
    const [command = '', ...rest] = CLI_OPENERS[process.platform] ?? CLI_DEFAULT_OPENER
    const child = spawn(command, [...rest, url], { stdio: 'ignore', detached: true })
    child.once('error', () => resolve(false))
    child.once('spawn', () => {
      child.unref()
      resolve(true)
    })
  })

const realTemp = (): string => {
  try {
    return realpathSync(tmpdir())
  } catch {
    return tmpdir()
  }
}

const script = process.argv[1]

process.stdout.on('error', (cause: NodeJS.ErrnoException) => {
  if (cause.code === CLI_PIPE_CLOSED) process.exit(CLI_EXITS.OK)
  throw cause
})

const interactive = process.stdin.isTTY === true

process.exitCode = await runCli(process.argv.slice(2), {
  out: (text) => process.stdout.write(`${text}\n`),
  err: (text) => process.stderr.write(`${text}\n`),
  env: process.env,
  home: homedir(),
  tty: process.stdout.isTTY === true,
  columns: process.stdout.columns,
  ask: interactive ? asking(process.stdin, process.stderr, interrupted) : undefined,
  askSecret: interactive ? askingSecret(process.stdin, process.stderr, interrupted) : undefined,
  read,
  lines,
  openUrl,
  machine: hostname(),
  temp: realTemp(),
  ...(script ? { self: { command: process.execPath, args: [realpathSync(script)] } } : {}),
})
