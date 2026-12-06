import {
  CLI_DEFAULT_OPENER,
  CLI_END_KEY,
  CLI_ENTER_KEYS,
  CLI_ERASE_KEYS,
  CLI_ESCAPE_END,
  CLI_ESCAPE_KEY,
  CLI_EXITS,
  CLI_INTERRUPT_KEY,
  CLI_OPENERS,
  CLI_PIPE_CLOSED,
  CLI_PRINTABLE_FROM,
} from '#cli/constants/cli'
import { runCli } from '#cli/lib/run'
import { spawn } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { homedir, hostname } from 'node:os'
import { createInterface } from 'node:readline'

const interrupted = (): never => {
  process.stderr.write('\n')
  process.exit(CLI_EXITS.INTERRUPTED)
}

const ask = (question: string): Promise<string> =>
  new Promise((resolve) => {
    const lines = createInterface({ input: process.stdin, output: process.stderr })
    const answered: string[] = []
    lines.on('SIGINT', interrupted)
    lines.on('close', () => resolve(answered[0] ?? ''))
    lines.question(question, (answer) => {
      answered.push(answer)
      lines.close()
    })
  })

const askSecret = (question: string): Promise<string> =>
  new Promise((resolve) => {
    const input = process.stdin
    process.stderr.write(question)
    input.setRawMode(true)
    input.setEncoding('utf8')
    input.resume()
    let typed = ''
    let escaping = false
    const done = (): void => {
      input.setRawMode(false)
      input.pause()
      input.off('data', heard)
      process.stderr.write('\n')
      resolve(typed)
    }
    const heard = (chunk: string): void => {
      for (const key of chunk) {
        if (key === CLI_INTERRUPT_KEY) {
          input.setRawMode(false)
          interrupted()
        }
        if (escaping) {
          escaping = !CLI_ESCAPE_END.test(key)
          continue
        }
        if (key === CLI_ESCAPE_KEY) {
          escaping = true
          continue
        }
        if (CLI_ENTER_KEYS.includes(key) || key === CLI_END_KEY) {
          done()
          return
        }
        if (CLI_ERASE_KEYS.includes(key)) typed = typed.slice(0, -1)
        else if ((key.codePointAt(0) ?? 0) >= CLI_PRINTABLE_FROM) typed = `${typed}${key}`
      }
    }
    input.on('data', heard)
  })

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
  ask: interactive ? ask : undefined,
  askSecret: interactive ? askSecret : undefined,
  read,
  lines,
  openUrl,
  machine: hostname(),
  ...(script ? { self: { command: process.execPath, args: [realpathSync(script)] } } : {}),
})
