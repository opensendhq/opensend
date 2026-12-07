import {
  RELEASE_ANONYMOUS_NPMRC,
  RELEASE_BRANCH,
  RELEASE_BUN_NODE_MARK,
  RELEASE_CHECK_STEPS,
  RELEASE_CLI_FILE,
  RELEASE_CLI_FOLDER,
  RELEASE_CLI_PACKAGE,
  RELEASE_DAY_MS,
  RELEASE_FOLDER_PREFIX,
  RELEASE_MANIFEST_FILE,
  RELEASE_FLAG_START,
  RELEASE_MODULES_FOLDER,
  RELEASE_NO_NODE,
  RELEASE_NO_TOKEN,
  RELEASE_NPM_CONFIG_ENV,
  RELEASE_NPM_TOKEN_ENV,
  RELEASE_NPMRC_FILE,
  RELEASE_NPMRC_LINE,
  RELEASE_NPMRC_MODE,
  RELEASE_NPMRC_PREFIX,
  RELEASE_ONLY,
  RELEASE_PACKAGE_FOLDER,
  RELEASE_PUBLISH_FLAG,
  RELEASE_REMOTE,
  RELEASE_SDK_FOLDER,
  RELEASE_SETUP_STEPS,
  RELEASE_SMOKE_CJS,
  RELEASE_SMOKE_ESM,
  RELEASE_SMOKE_MANIFEST,
  RELEASE_SMOKE_PREFIX,
  RELEASE_SMOKE_TYPES,
  RELEASE_SMOKE_TYPES_FILE,
  RELEASE_STATE_FOLDER,
  RELEASE_TARBALLS_PREFIX,
  RELEASE_INTERRUPT_SIGNAL,
  RELEASE_INTERRUPTED_EXIT,
  RELEASE_TOKEN_REFUSED,
  RELEASE_WHOAMI,
  RELEASE_STATE_SCRIPT,
  RELEASE_TSC,
  RELEASE_TSC_FLAGS,
  RELEASE_VIEW_TRIES,
  RELEASE_VIEW_WAIT_MS,
  releaseDrift,
  releaseNothing,
  releasePending,
  releaseSummary,
} from '@/release/constants'
import { PRODUCT_PACKAGE } from '@api/constants/product-config'
import { SECURITY_TXT_RENEW_DAYS } from '@api/constants/security-txt'
import { valuesOf } from '@api/constants/sets'
import type { ReleasePacked, ReleaseState, ReleaseStep, ReleaseTrack } from '@/release/types'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dir, '../..')
const plainPath = (process.env.PATH ?? '')
  .split(delimiter)
  .filter((dir) => !dir.includes(RELEASE_BUN_NODE_MARK))
  .join(delimiter)
const plain = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== RELEASE_NPM_TOKEN_ENV)),
  PATH: plainPath,
}
const tokened = { ...process.env, PATH: plainPath }
const given = process.argv.slice(2)
const publishing = given.includes(RELEASE_PUBLISH_FLAG)
const only = given.find((word) => !word.startsWith(RELEASE_FLAG_START)) ?? null
if (only !== null && !valuesOf(RELEASE_ONLY).some((name) => name === only)) {
  console.error(`The release check takes ${valuesOf(RELEASE_ONLY).join(' or ')}, or nothing to release every package that is ready.`)
  process.exit(1)
}
if (publishing && !(process.env[RELEASE_NPM_TOKEN_ENV] ?? '').trim()) {
  console.error(RELEASE_NO_TOKEN)
  process.exit(1)
}

const leftovers = new Set<string>()
process.on('exit', () => {
  for (const path of leftovers) rmSync(path, { recursive: true, force: true })
})
process.on(RELEASE_INTERRUPT_SIGNAL, () => process.exit(RELEASE_INTERRUPTED_EXIT))

const npmrc = publishing
  ? join(mkdtempSync(join(tmpdir(), RELEASE_NPMRC_PREFIX)), RELEASE_NPMRC_FILE)
  : null
if (npmrc) leftovers.add(dirname(npmrc))
const anonymous = npmrc ? join(dirname(npmrc), RELEASE_ANONYMOUS_NPMRC) : null
if (npmrc && anonymous) {
  writeFileSync(npmrc, RELEASE_NPMRC_LINE, { mode: RELEASE_NPMRC_MODE })
  writeFileSync(anonymous, '', { mode: RELEASE_NPMRC_MODE })
  const who = Bun.spawnSync(RELEASE_WHOAMI, {
    env: { ...tokened, [RELEASE_NPM_CONFIG_ENV]: npmrc },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (who.exitCode !== 0) {
    console.error(RELEASE_TOKEN_REFUSED)
    process.exit(1)
  }
  console.log(`npm takes the token as ${who.stdout.toString().trim()}.`)
}

const fail = (message: string): never => {
  console.error(`The release check stopped: ${message}`)
  process.exit(1)
}

const node = Bun.which('node', { PATH: plainPath }) ?? fail(RELEASE_NO_NODE)

const run = (step: ReleaseStep, base: string): string => {
  const folder = join(base, step.folder)
  process.stdout.write(`${step.label}... `)
  const done = Bun.spawnSync(step.command, {
    cwd: folder,
    env: { ...plain, ...step.env },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  if (done.exitCode !== 0) {
    console.log('failed')
    console.error(`${done.stdout.toString()}${done.stderr.toString()}`.trim().split('\n').slice(-40).join('\n'))
    return fail(`${step.label} failed in ${folder}.`)
  }
  console.log('ok')
  return done.stdout.toString()
}

const releasing = (name: string, track: ReleaseTrack): boolean => {
  if (track.entry !== track.code) {
    fail(`the ${name} is ${track.code} in the code, but its newest changelog entry is ${track.entry ?? 'missing'}.`)
  }
  return track.published === null
}

const packed = (label: string, folder: string, destination: string): string => {
  const output = run({ label, command: ['npm', 'pack', '--pack-destination', destination], folder }, '')
  return join(destination, output.trim().split('\n').at(-1) ?? '')
}

run({ label: `Fetch ${RELEASE_REMOTE}/${RELEASE_BRANCH}`, command: ['git', 'fetch', RELEASE_REMOTE, RELEASE_BRANCH], folder: root }, '')
const commit = run(
  { label: 'Read its commit', command: ['git', 'rev-parse', `${RELEASE_REMOTE}/${RELEASE_BRANCH}`], folder: root },
  '',
).trim()
const folder = mkdtempSync(join(tmpdir(), RELEASE_FOLDER_PREFIX))
leftovers.add(folder)
run({ label: 'Clone it', command: ['git', 'clone', '--quiet', '--no-checkout', root, folder], folder: root }, '')
run({ label: 'Check it out', command: ['git', 'checkout', '--quiet', '--detach', commit], folder }, '')
for (const step of RELEASE_SETUP_STEPS) run(step, folder)

const state = JSON.parse(
  run({ label: 'Read the versions', command: ['bun', RELEASE_STATE_SCRIPT], folder: RELEASE_STATE_FOLDER }, folder),
) as ReleaseState
const here = JSON.parse(
  run({ label: 'Read the versions in your working copy', command: ['bun', RELEASE_STATE_SCRIPT], folder: RELEASE_STATE_FOLDER }, root),
) as ReleaseState
const drifts = [
  ...(only !== RELEASE_ONLY.CLI && here.sdk.code !== state.sdk.code ? [releaseDrift('SDK', here.sdk.code, state.sdk.code)] : []),
  ...(only !== RELEASE_ONLY.SDK && here.cli.code !== state.cli.code ? [releaseDrift('CLI', here.cli.code, state.cli.code)] : []),
]
if (drifts.length > 0 && publishing) fail(drifts.join(' Also, '))
for (const drift of drifts) console.warn(`Note: ${drift}`)
const sdk = only !== RELEASE_ONLY.CLI && releasing('SDK', state.sdk)
const cli = only !== RELEASE_ONLY.SDK && releasing('CLI', state.cli)
if (!sdk && !cli) fail(releaseNothing(only))
if (Date.parse(state.securityExpires) - Date.now() < SECURITY_TXT_RENEW_DAYS * RELEASE_DAY_MS) {
  fail(`security.txt expires on ${state.securityExpires}. Move SECURITY_TXT_EXPIRES in apps/api/src/constants/security-txt.ts a year ahead first.`)
}
for (const step of RELEASE_CHECK_STEPS) run(step, folder)

const tarballFolder = mkdtempSync(join(tmpdir(), RELEASE_TARBALLS_PREFIX))
leftovers.add(tarballFolder)
const tarballs: ReleasePacked = {
  sdk: sdk ? packed('Pack the SDK', join(folder, RELEASE_SDK_FOLDER, RELEASE_PACKAGE_FOLDER), tarballFolder) : null,
  cli: cli ? packed('Pack the CLI', join(folder, RELEASE_CLI_FOLDER, RELEASE_PACKAGE_FOLDER), tarballFolder) : null,
}
const smoke = mkdtempSync(join(tmpdir(), RELEASE_SMOKE_PREFIX))
leftovers.add(smoke)
writeFileSync(join(smoke, RELEASE_MANIFEST_FILE), RELEASE_SMOKE_MANIFEST)
writeFileSync(join(smoke, RELEASE_SMOKE_TYPES_FILE), RELEASE_SMOKE_TYPES)
const installed = [tarballs.sdk, tarballs.cli].flatMap((tarball) => (tarball ? [tarball] : []))
run({ label: 'Install the tarballs', command: ['npm', 'install', '--no-audit', '--no-fund', ...installed], folder: smoke }, '')
if (sdk) {
  run({ label: 'Import the SDK as an ES module on Node', command: [node, '--input-type=module', '-e', RELEASE_SMOKE_ESM], folder: smoke }, '')
  run({ label: 'Require the SDK from CommonJS on Node', command: [node, '-e', RELEASE_SMOKE_CJS], folder: smoke }, '')
  run(
    { label: 'Typecheck a program that uses it', command: [node, join(folder, RELEASE_TSC), ...RELEASE_TSC_FLAGS, RELEASE_SMOKE_TYPES_FILE], folder: smoke },
    '',
  )
}
if (cli) {
  const cliFile = join(smoke, RELEASE_MODULES_FOLDER, RELEASE_CLI_PACKAGE, RELEASE_CLI_FILE)
  const version = run({ label: 'Run the CLI on Node', command: [node, cliFile, '--version'], folder: smoke }, '').trim()
  if (version !== state.cli.code) fail(`the packed CLI says ${version}, not ${state.cli.code}.`)
}

const published = (
  label: string,
  tarball: string,
  name: string,
  version: string,
  npmrc: string,
  anonymous: string,
): void => {
  console.log(`Publish the ${label} ${version}...`)
  const done = Bun.spawnSync(['npm', 'publish', tarball, '--access', 'public'], {
    cwd: smoke,
    env: { ...tokened, [RELEASE_NPM_CONFIG_ENV]: npmrc },
    stdin: 'inherit',
    stdout: 'inherit',
    stderr: 'inherit',
  })
  if (done.exitCode !== 0) fail(`npm did not take the ${label} ${version}.`)
  for (let tries = 1; tries <= RELEASE_VIEW_TRIES; tries += 1) {
    const seen = Bun.spawnSync(['npm', 'view', `${name}@${version}`, 'version'], {
      cwd: smoke,
      env: { ...plain, [RELEASE_NPM_CONFIG_ENV]: anonymous },
      stdout: 'pipe',
      stderr: 'pipe',
    })
    if (seen.stdout.toString().trim() === version) return
    Bun.sleepSync(RELEASE_VIEW_WAIT_MS)
  }
  console.log(releasePending(label, name, version))
}

if (publishing && npmrc && anonymous) {
  if (tarballs.sdk) published('SDK', tarballs.sdk, PRODUCT_PACKAGE, state.sdk.code, npmrc, anonymous)
  if (tarballs.cli) published('CLI', tarballs.cli, RELEASE_CLI_PACKAGE, state.cli.code, npmrc, anonymous)
}

console.log(releaseSummary(commit, state, tarballs, publishing).join('\n'))
if (!publishing) leftovers.delete(tarballFolder)
