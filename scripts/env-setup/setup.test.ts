import { afterEach, describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  ENV_SETUP_ENVIRONMENT,
  ENV_SETUP_GENERATED,
  ENV_SETUP_LINE,
  ENV_SETUP_PRODUCT,
  ENV_SETUP_PROJECTS,
  ENV_SETUP_ROOT_ENV,
  ENV_SETUP_SAID,
  ENV_SETUP_TEST_CALLS,
  ENV_SETUP_TEST_LOCAL_VALUE,
  ENV_SETUP_TEST_NEEDED,
  ENV_SETUP_TEST_OTHER_WORKSPACE,
  ENV_SETUP_TEST_PROJECTS,
  ENV_SETUP_TEST_RUN_MODE,
  ENV_SETUP_TEST_STDIN_SECRET,
  ENV_SETUP_TEST_STUB,
  ENV_SETUP_TEST_STUBS,
  ENV_SETUP_TEST_TEMP_PREFIX,
  ENV_SETUP_TEST_TWO_WORKSPACES,
  ENV_SETUP_TEST_WORKSPACE,
  ENV_SETUP_WORKSPACE_FILE,
} from '@/env-setup/constants'
import { ENV_SETUP_PATHS } from '@/env-setup/env-setup-paths'
import type { EnvSetupWalk, EnvSetupWalkInput } from '@/env-setup/types'
import { WORKER_SECRET_FATES, WORKER_SECRETS } from '@api/constants/worker-secrets'

const repository = join(import.meta.dir, '..', '..')
const script = join(import.meta.dir, 'index.ts')
const folders: string[] = []

const namesOf = (file: string): Map<string, string> =>
  new Map(
    readFileSync(join(repository, file), 'utf8')
      .split('\n')
      .map((line) => ENV_SETUP_LINE.exec(line))
      .filter((match): match is RegExpExecArray => match !== null)
      .map(([, name = '', value = '']) => [name, value]),
  )

const allExampleNames = (): string =>
  ENV_SETUP_PROJECTS.flatMap((project) => [...namesOf(project.example).keys()]).join(',')

const walk = (given: EnvSetupWalkInput): EnvSetupWalk => {
  const root = mkdtempSync(join(tmpdir(), ENV_SETUP_TEST_TEMP_PREFIX))
  folders.push(root)
  const stubs = join(root, ENV_SETUP_TEST_STUBS)
  mkdirSync(stubs)
  writeFileSync(join(stubs, 'envless'), ENV_SETUP_TEST_STUB, { mode: ENV_SETUP_TEST_RUN_MODE })
  for (const project of ENV_SETUP_PROJECTS) {
    mkdirSync(join(root, project.example, '..'), { recursive: true })
    cpSync(join(repository, project.example), join(root, project.example))
  }
  const calls = join(root, ENV_SETUP_TEST_CALLS)
  const done = Bun.spawnSync([process.execPath, script, ...(given.args ?? [])], {
    env: {
      PATH: `${stubs}:${ENV_SETUP_PATHS.TOOL_FOLDERS}`,
      [ENV_SETUP_ROOT_ENV]: root,
      CALLS: calls,
      SIGNED_IN: given.signedIn === false ? '' : '1',
      WORKSPACES: (given.workspaces ?? [ENV_SETUP_TEST_WORKSPACE]).join(','),
      PRODUCTS: (given.products ?? []).join(','),
      PROJECTS: (given.projects ?? []).join(','),
      ENVIRONMENTS: (given.environments ?? []).join(','),
      VARIABLES: (given.variables ?? []).join(','),
    },
  })
  return {
    code: done.exitCode,
    said: `${done.stdout.toString()}${done.stderr.toString()}`,
    calls: existsSync(calls) ? readFileSync(calls, 'utf8').split('\n').filter(Boolean) : [],
    pushed: [],
    root,
  }
}

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true })
})

describe('the envless setup', () => {
  test('asks a stranger to sign in first, and touches nothing', () => {
    const done = walk({ signedIn: false })
    expect(done.code).toBe(1)
    expect(done.said).toContain(ENV_SETUP_SAID.SIGN_IN)
    expect(done.calls).toEqual([])
    expect(existsSync(join(done.root, ENV_SETUP_WORKSPACE_FILE))).toBe(false)
  })

  test('makes the product and its three projects, adds every example value and a fresh secret, and remembers the workspace', () => {
    const done = walk({})
    expect(done.code).toBe(0)
    expect(done.calls).toContain(`envless product create ${ENV_SETUP_PRODUCT} --workspace ${ENV_SETUP_TEST_WORKSPACE}`)
    for (const project of ENV_SETUP_PROJECTS) {
      expect(done.calls).toContain(
        `envless project create ${project.slug} --workspace ${ENV_SETUP_TEST_WORKSPACE} --product ${ENV_SETUP_PRODUCT} --env ${ENV_SETUP_ENVIRONMENT}`,
      )
      const set = done.calls.find(
        (line) => line.startsWith('envless var set ') && line.includes(` --project ${project.slug} `) && !line.includes('--stdin'),
      )
      for (const [name, value] of namesOf(project.example)) {
        if (ENV_SETUP_GENERATED[name]) continue
        expect(set).toContain(` ${name}=${value} `)
      }
    }
    const secrets = done.calls.filter((line) => line.includes(' --stdin '))
    expect(secrets).toHaveLength(Object.keys(ENV_SETUP_GENERATED).length)
    for (const line of secrets) expect(ENV_SETUP_TEST_STDIN_SECRET.test(line)).toBe(true)
    expect(readFileSync(join(done.root, ENV_SETUP_WORKSPACE_FILE), 'utf8').trim()).toBe(ENV_SETUP_TEST_WORKSPACE)
  })

  test('asks which workspace when there are several, and takes the one it is given', () => {
    const asked = walk({ workspaces: ENV_SETUP_TEST_TWO_WORKSPACES.split(',') })
    expect(asked.code).toBe(1)
    expect(asked.said).toContain(ENV_SETUP_SAID.CHOOSE)
    expect(asked.said).toContain(ENV_SETUP_TEST_OTHER_WORKSPACE)
    expect(asked.calls).toEqual([])

    const given = walk({
      workspaces: ENV_SETUP_TEST_TWO_WORKSPACES.split(','),
      args: ['--workspace', ENV_SETUP_TEST_OTHER_WORKSPACE],
    })
    expect(given.code).toBe(0)
    expect(readFileSync(join(given.root, ENV_SETUP_WORKSPACE_FILE), 'utf8').trim()).toBe(
      ENV_SETUP_TEST_OTHER_WORKSPACE,
    )
  })

  test('run again, keeps every value already there and makes nothing twice', () => {
    const done = walk({
      products: [ENV_SETUP_PRODUCT],
      projects: ENV_SETUP_TEST_PROJECTS.split(','),
      environments: [ENV_SETUP_ENVIRONMENT],
      variables: allExampleNames().split(','),
    })
    expect(done.code).toBe(0)
    expect(done.calls).toEqual([])
  })
})

describe('the envless examples', () => {
  test('hold every name the API reads, and only those', () => {
    const read = Object.entries(WORKER_SECRETS)
      .filter(([, fate]) => fate !== WORKER_SECRET_FATES.NEVER)
      .map(([name]) => name)
      .sort()
    const [server] = ENV_SETUP_PROJECTS
    expect([...namesOf(server?.example ?? '').keys()].sort()).toEqual(read)
  })

  test('hold what the dev servers need, and nothing but local addresses or empty values', () => {
    for (const project of ENV_SETUP_PROJECTS) {
      const names = namesOf(project.example)
      if (project.slug !== ENV_SETUP_PROJECTS[0]?.slug) {
        for (const needed of ENV_SETUP_TEST_NEEDED) expect(names.has(needed)).toBe(true)
      }
      for (const [name, value] of names) {
        expect({ name, local: ENV_SETUP_TEST_LOCAL_VALUE.test(value) }).toEqual({ name, local: true })
      }
    }
  })
})
