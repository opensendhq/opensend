import { resolve } from 'node:path'

import {
  RELEASE_ENVLESS_ENVIRONMENT,
  RELEASE_ENVLESS_ENVIRONMENTS,
  RELEASE_ENVLESS_ENV_LIST,
  RELEASE_ENVLESS_LOCAL,
  RELEASE_ENVLESS_LOCAL_CREATE,
  RELEASE_ENVLESS_QUIET,
  RELEASE_ENVLESS_SCOPE,
  RELEASE_LOCAL_TITLE,
  RELEASE_TOKEN_MOVE,
  RELEASE_TOKEN_NAMES,
  RELEASE_TOKEN_RENAMES,
  RELEASE_TOKEN_VALUES,
  RELEASE_TOKENS_TITLE,
  releaseLocalCreated,
  releaseNamesAdded,
  releaseRemoveByHand,
  releaseTokenMoved,
} from '@/release/constants'
import type { ReleaseEnvlessEntry } from '@/release/types'

const root = resolve(import.meta.dir, '../..')

const envless = (words: string[]): string => {
  const done = Bun.spawnSync(['envless', ...words], {
    env: { ...process.env, ...RELEASE_ENVLESS_QUIET },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (done.exitCode !== 0) {
    console.error(`${done.stdout.toString()}${done.stderr.toString()}`.trim())
    process.exit(1)
  }
  return done.stdout.toString()
}

const listed = (words: string[]): ReleaseEnvlessEntry[] =>
  JSON.parse(envless([...words, ...RELEASE_ENVLESS_SCOPE, '--json'])) as ReleaseEnvlessEntry[]

const environments = new Set(listed(RELEASE_ENVLESS_ENV_LIST).map((entry) => entry.slug))
if (!environments.has(RELEASE_ENVLESS_LOCAL)) {
  envless(RELEASE_ENVLESS_LOCAL_CREATE)
  console.log(releaseLocalCreated())
}

const names = (environment: string): Set<string | undefined> =>
  new Set(listed(['var', 'list', '--env', environment]).map((entry) => entry.name))

for (const environment of RELEASE_ENVLESS_ENVIRONMENTS) {
  for (const [from, to] of Object.entries(RELEASE_TOKEN_RENAMES)) {
    if (!names(environment).has(from)) continue
    const moved = Bun.spawnSync(
      ['envless', 'run', ...RELEASE_ENVLESS_SCOPE, '--env', environment, '--', 'bun', RELEASE_TOKEN_MOVE, from, to, environment],
      { cwd: root, env: { ...process.env, ...RELEASE_ENVLESS_QUIET }, stdout: 'inherit', stderr: 'inherit' },
    )
    if (moved.exitCode !== 0) process.exit(1)
    const removed = Bun.spawnSync(['envless', 'var', 'rm', from, ...RELEASE_ENVLESS_SCOPE, '--env', environment, '--yes'], {
      env: { ...process.env, ...RELEASE_ENVLESS_QUIET },
      stdout: 'pipe',
      stderr: 'pipe',
    })
    console.log(removed.exitCode === 0 ? releaseTokenMoved(from, to, environment) : releaseRemoveByHand(from, to, environment))
  }
  const present = names(environment)
  const absent = RELEASE_TOKEN_NAMES.filter((name) => !present.has(name))
  if (absent.length > 0) {
    envless(['var', 'set', ...absent.map((name) => `${name}=`), ...RELEASE_ENVLESS_SCOPE, '--env', environment])
    console.log(releaseNamesAdded(absent, environment))
  }
}

for (const environment of RELEASE_ENVLESS_ENVIRONMENTS) {
  console.log(environment === RELEASE_ENVLESS_ENVIRONMENT ? RELEASE_TOKENS_TITLE : RELEASE_LOCAL_TITLE)
  Bun.spawnSync(
    ['envless', 'run', ...RELEASE_ENVLESS_SCOPE, '--env', environment, '--', 'bun', RELEASE_TOKEN_VALUES, environment],
    { cwd: root, env: { ...process.env, ...RELEASE_ENVLESS_QUIET }, stdout: 'inherit', stderr: 'inherit' },
  )
}
