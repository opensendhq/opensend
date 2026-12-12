import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { parseArgs } from 'node:util'
import { join } from 'node:path'

import {
  ENV_SETUP_ENVIRONMENT,
  ENV_SETUP_FLAGS,
  ENV_SETUP_GENERATED,
  ENV_SETUP_HEX,
  ENV_SETUP_JSON_START,
  ENV_SETUP_LINE,
  ENV_SETUP_PRODUCT,
  ENV_SETUP_PROJECTS,
  ENV_SETUP_ROOT_ENV,
  ENV_SETUP_SAID,
  ENV_SETUP_WHOAMI,
  ENV_SETUP_WORKSPACE_FILE,
  ENV_SETUP_WORKSPACES,
} from '@/env-setup/constants'
import type { EnvSetupRun, EnvSetupSlugged } from '@/env-setup/types'

const root = process.env[ENV_SETUP_ROOT_ENV] ?? join(import.meta.dir, '..', '..')
const { values } = parseArgs({ options: ENV_SETUP_FLAGS, allowPositionals: true })

const envless = (args: string[]): EnvSetupRun => {
  const done = spawnSync('envless', args, { encoding: 'utf8' })
  return { ok: done.status === 0, out: done.stdout ?? '', err: done.stderr ?? '' }
}

const stop = (lines: string[]): never => {
  for (const line of lines) console.error(line)
  process.exit(1)
}

const listed = (args: string[]): string[] => {
  const done = envless(args)
  if (!done.ok) stop([done.err.trim(), ENV_SETUP_SAID.FAILED].filter(Boolean))
  const start = done.out.search(ENV_SETUP_JSON_START)
  const items: EnvSetupSlugged[] = start < 0 ? [] : JSON.parse(done.out.slice(start))
  return items.map((item) => item.slug ?? item.name ?? '').filter(Boolean)
}

const step = (args: string[]): void => {
  const done = envless(args)
  if (!done.ok) stop([done.err.trim() || done.out.trim(), ENV_SETUP_SAID.FAILED].filter(Boolean))
}

const examplesOf = (file: string): Map<string, string> =>
  new Map(
    readFileSync(join(root, file), 'utf8')
      .split('\n')
      .map((line) => ENV_SETUP_LINE.exec(line.trim()))
      .filter((match): match is RegExpExecArray => match !== null)
      .map(([, name = '', value = '']) => [name, value]),
  )

const valueOf = (name: string, example: string): string => {
  const bytes = ENV_SETUP_GENERATED[name]
  return example === '' && bytes ? randomBytes(bytes).toString(ENV_SETUP_HEX) : example
}

if (!envless(ENV_SETUP_WHOAMI).ok) stop([ENV_SETUP_SAID.SIGN_IN])

const workspaces = listed(ENV_SETUP_WORKSPACES)
const asked = typeof values.workspace === 'string' ? values.workspace : ''
if (workspaces.length === 0) stop([ENV_SETUP_SAID.NO_WORKSPACE])
if (asked && !workspaces.includes(asked))
  stop([`"${asked}" ${ENV_SETUP_SAID.UNKNOWN}`, ...workspaces])
if (!asked && workspaces.length > 1) stop([ENV_SETUP_SAID.CHOOSE, ...workspaces])
const workspace = asked || workspaces[0] || ''
const product =
  typeof values.product === 'string' && values.product ? values.product : ENV_SETUP_PRODUCT
const scope = ['--workspace', workspace, '--product', product]

if (!listed(['product', 'list', '--workspace', workspace, '--json']).includes(product)) {
  step(['product', 'create', product, '--workspace', workspace])
  console.log(`made the product ${product} in ${workspace}`)
}

const projects = listed(['project', 'list', ...scope, '--json'])

for (const project of ENV_SETUP_PROJECTS) {
  const at = [...scope, '--project', project.slug]
  if (!projects.includes(project.slug)) {
    step(['project', 'create', project.slug, ...scope, '--env', ENV_SETUP_ENVIRONMENT])
  } else if (!listed(['env', 'list', ...at, '--json']).includes(ENV_SETUP_ENVIRONMENT)) {
    step(['env', 'create', ENV_SETUP_ENVIRONMENT, ...at])
  }
  const held = new Set(listed(['var', 'list', ...at, '--env', ENV_SETUP_ENVIRONMENT, '--json']))
  const missing = [...examplesOf(project.example)].filter(([name]) => !held.has(name))
  const plain = missing.filter(([name]) => !ENV_SETUP_GENERATED[name])
  if (plain.length > 0) {
    step([
      'var',
      'set',
      ...plain.map(([name, example]) => `${name}=${example}`),
      ...at,
      '--env',
      ENV_SETUP_ENVIRONMENT,
    ])
  }
  for (const [name, example] of missing.filter(([entry]) => ENV_SETUP_GENERATED[entry])) {
    const done = spawnSync(
      'envless',
      ['var', 'set', name, '--stdin', ...at, '--env', ENV_SETUP_ENVIRONMENT],
      { input: valueOf(name, example), encoding: 'utf8' },
    )
    if (done.status !== 0) stop([(done.stderr ?? '').trim(), ENV_SETUP_SAID.FAILED].filter(Boolean))
  }
  console.log(
    `${product}/${project.slug}/${ENV_SETUP_ENVIRONMENT}: ${missing.length} added, ${held.size} kept as they were`,
  )
}

writeFileSync(join(root, ENV_SETUP_WORKSPACE_FILE), `${workspace}\n`)
console.log(ENV_SETUP_SAID.DONE)
console.log(ENV_SETUP_SAID.CONNECT)
