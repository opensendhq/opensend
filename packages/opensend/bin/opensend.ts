import { runCli } from '#opensend/lib/cli'
import { homedir } from 'node:os'
import { createInterface } from 'node:readline/promises'

const ask = async (question: string): Promise<string> => {
  const lines = createInterface({ input: process.stdin, output: process.stderr })
  try {
    return await lines.question(question)
  } finally {
    lines.close()
  }
}

process.exitCode = await runCli(process.argv.slice(2), {
  out: (text) => console.log(text),
  err: (text) => console.error(text),
  env: process.env,
  home: homedir(),
  ask: process.stdin.isTTY ? ask : undefined,
})
