import { join } from 'node:path'

const APP = join(import.meta.dir, '../../../packages/app')

export const appWords = <Answer>(file: string, name: string, calls: unknown[][]): Answer[] => {
  const code = [
    `import { ${name} } from ${JSON.stringify(join(APP, file))}`,
    `console.log(JSON.stringify((await Bun.stdin.json()).map((given) => ${name}(...given) ?? null)))`,
  ].join('\n')
  const run = Bun.spawnSync(['bun', '-e', code], {
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
    cwd: APP,
    stdin: Buffer.from(JSON.stringify(calls)),
  })
  const out = run.stdout.toString().trim()
  if (run.exitCode !== 0 || out === '') throw new Error(run.stderr.toString())
  return JSON.parse(out)
}
