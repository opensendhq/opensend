import { RELEASE_ENVLESS_QUIET, RELEASE_ENVLESS_SCOPE } from '@/release/constants'

const [from = '', to = '', environment = ''] = process.argv.slice(2)
const value = process.env[from] ?? ''
if (value.trim() && !(process.env[to] ?? '').trim()) {
  const done = Bun.spawnSync(['envless', 'var', 'set', to, '--stdin', ...RELEASE_ENVLESS_SCOPE, '--env', environment], {
    env: { ...process.env, ...RELEASE_ENVLESS_QUIET },
    stdin: new TextEncoder().encode(value),
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (done.exitCode !== 0) {
    console.error(done.stderr.toString().trim())
    process.exit(1)
  }
}
