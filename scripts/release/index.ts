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
  RELEASE_NAMES,
  RELEASE_NO_NODE,
  RELEASE_NO_PYTHON,
  RELEASE_PYTHON_BIN,
  RELEASE_PYTHON_BUILD,
  RELEASE_PYTHON_BY_HAND,
  RELEASE_PYTHON_E2E,
  RELEASE_PYTHON_ENV,
  RELEASE_PYTHON_FILES,
  RELEASE_PYTHON_FOLDER,
  RELEASE_PYTHON_SMOKE,
  RELEASE_PYTHON_TOOLS,
  RELEASE_PYTHON_VERSION,
  RELEASE_PYTHON_WHEEL,
  RELEASE_GO_BY_HAND,
  RELEASE_GO_COPY,
  RELEASE_GO_E2E,
  RELEASE_GO_ENV,
  RELEASE_GO_FOLDER,
  RELEASE_GO_MODULE_FILE,
  RELEASE_GO_MODULE_LINE,
  RELEASE_GO_SMOKE,
  RELEASE_GO_SMOKE_FILE,
  RELEASE_GO_SMOKE_MAIN,
  RELEASE_NO_GO,
  RELEASE_LARAVEL_BY_HAND,
  RELEASE_LARAVEL_COPY,
  RELEASE_LARAVEL_E2E,
  RELEASE_LARAVEL_ENV,
  RELEASE_LARAVEL_FOLDER,
  RELEASE_LARAVEL_INSTALL,
  RELEASE_LARAVEL_SMOKE,
  RELEASE_LARAVEL_SUITES,
  RELEASE_LARAVEL_TESTS,
  RELEASE_LARAVEL_UNIT,
  RELEASE_LARAVEL_VERSION,
  RELEASE_DOTNET_ARTIFACTS,
  RELEASE_DOTNET_BY_HAND,
  RELEASE_DOTNET_COPY,
  RELEASE_DOTNET_E2E,
  RELEASE_DOTNET_ENV,
  RELEASE_DOTNET_FOLDER,
  RELEASE_DOTNET_PACK,
  RELEASE_DOTNET_PACKAGE_ENDING,
  RELEASE_DOTNET_PACKAGES,
  RELEASE_DOTNET_PROJECT,
  RELEASE_DOTNET_ROOT_ENV,
  RELEASE_DOTNET_RUN,
  RELEASE_DOTNET_SMOKE,
  RELEASE_DOTNET_SMOKE_FILE,
  RELEASE_DOTNET_SMOKE_MAIN,
  RELEASE_DOTNET_SMOKE_PROJECT,
  RELEASE_NO_DOTNET,
  releaseDotnetSmokeProject,
  RELEASE_NO_RUST,
  RELEASE_RUST_BY_HAND,
  RELEASE_RUST_COPY,
  RELEASE_RUST_E2E,
  RELEASE_RUST_ENV,
  RELEASE_RUST_FOLDER,
  RELEASE_RUST_LEFT_OUT,
  RELEASE_RUST_PACK,
  RELEASE_RUST_PACKAGE_ENDING,
  RELEASE_RUST_PACKED,
  RELEASE_RUST_RUN,
  RELEASE_RUST_SMOKE,
  RELEASE_RUST_SMOKE_APP,
  RELEASE_RUST_SMOKE_CRATE,
  RELEASE_RUST_SMOKE_FILE,
  RELEASE_RUST_SMOKE_MAIN,
  RELEASE_RUST_TARGET,
  RELEASE_RUST_TEST,
  RELEASE_RUST_UNPACK,
  releaseRustSmokeProject,
  RELEASE_JAVA_BIN,
  RELEASE_JAVA_BUILD,
  RELEASE_JAVA_BUILT,
  RELEASE_JAVA_BY_HAND,
  RELEASE_JAVA_COPY,
  RELEASE_JAVA_E2E,
  RELEASE_JAVA_FOLDER,
  RELEASE_JAVA_HOME_ENV,
  RELEASE_JAVA_JAR,
  RELEASE_JAVA_MANIFEST,
  RELEASE_JAVA_POM,
  RELEASE_JAVA_SMOKE,
  RELEASE_JAVA_SMOKE_CLASS,
  RELEASE_JAVA_SMOKE_FILE,
  RELEASE_JAVA_SMOKE_MAIN,
  RELEASE_JAVA_SUITE,
  RELEASE_JAVA_TARGET,
  RELEASE_JAVA_TESTS,
  RELEASE_JAVA_TESTS_OUT,
  RELEASE_NO_JAVA,
  RELEASE_NO_PHP,
  RELEASE_PHP_AUTOLOAD,
  RELEASE_SERVER_BUILD,
  RELEASE_SERVER_DATA,
  RELEASE_SERVER_FOLDER,
  RELEASE_SERVER_HEALTH_TRIES,
  RELEASE_SERVER_HEALTH_WAIT_MS,
  RELEASE_SERVER_MANIFEST,
  RELEASE_SERVER_PAGE,
  RELEASE_SERVER_PROGRAM,
  RELEASE_SERVER_SMOKE,
  RELEASE_SERVER_START,
  RELEASE_SERVER_VERSION_WORD,
  RELEASE_PHP_BY_HAND,
  RELEASE_PHP_COPY,
  RELEASE_PHP_E2E,
  RELEASE_PHP_ENV,
  RELEASE_PHP_FOLDER,
  RELEASE_PHP_HOME,
  RELEASE_PHP_INSTALL,
  RELEASE_PHP_MANIFEST,
  RELEASE_PHP_SMOKE,
  RELEASE_PHP_TESTS,
  RELEASE_PHP_VALIDATE,
  RELEASE_PHP_VERSION,
  releaseGoSmokeModule,
  releaseLaravelSmokeManifest,
  releasePhpSmokeManifest,
  releaseServerEnv,
  releaseServerOrigin,
  RELEASE_NO_RUBY,
  RELEASE_RUBY_BY_HAND,
  RELEASE_RUBY_E2E,
  RELEASE_RUBY_ENV,
  RELEASE_RUBY_FOLDER,
  RELEASE_RUBY_GEMS,
  RELEASE_RUBY_GEMSPEC,
  RELEASE_RUBY_GEM_PATH,
  RELEASE_RUBY_LOADED,
  RELEASE_RUBY_TESTS,
  releaseRubyGem,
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
  releaseWanted,
  releasePending,
  releaseSummary,
} from '@/release/constants'
import { API_PATHS } from '@api/constants/api-paths'
import { SDK_RUST_MANIFEST } from '@api/constants/sdk-rust'
import {
  PRODUCT_CRATE,
  PRODUCT_LARAVEL_PACKAGE,
  PRODUCT_PACKAGE,
  PRODUCT_MAVEN_ARTIFACT,
  PRODUCT_NUGET_PACKAGE,
  PRODUCT_PACKAGIST_PACKAGE,
  PRODUCT_SERVER_PACKAGE,
} from '@api/constants/product-config'
import { SDK_JAVA_EXTENSION, SDK_JAVA_FLOOR } from '@api/constants/sdk-java'
import { SECURITY_TXT_RENEW_DAYS } from '@api/constants/security-txt'
import { valuesOf } from '@api/constants/sets'
import type {
  ReleaseLaravelManifest,
  ReleaseOnly,
  ReleasePacked,
  ReleasePhpManifest,
  ReleaseState,
  ReleaseStep,
  ReleaseTrack,
} from '@/release/types'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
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
const named = given.find((word) => !word.startsWith(RELEASE_FLAG_START)) ?? null
const only = valuesOf(RELEASE_ONLY).find((name) => name === named) ?? null
if (named !== null && only === null) {
  console.error(`The release check takes ${valuesOf(RELEASE_ONLY).join(' or ')}, or nothing to release every package that is ready.`)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.PYTHON) {
  console.error(RELEASE_PYTHON_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.RUBY) {
  console.error(RELEASE_RUBY_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.GO) {
  console.error(RELEASE_GO_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.PHP) {
  console.error(RELEASE_PHP_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.LARAVEL) {
  console.error(RELEASE_LARAVEL_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.JAVA) {
  console.error(RELEASE_JAVA_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.DOTNET) {
  console.error(RELEASE_DOTNET_BY_HAND)
  process.exit(1)
}
if (publishing && only === RELEASE_ONLY.RUST) {
  console.error(RELEASE_RUST_BY_HAND)
  process.exit(1)
}
const wanted = (name: ReleaseOnly): boolean => releaseWanted(name, only, publishing)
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
const folder = realpathSync(mkdtempSync(join(tmpdir(), RELEASE_FOLDER_PREFIX)))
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
  ...(wanted(RELEASE_ONLY.SDK) && here.sdk.code !== state.sdk.code ? [releaseDrift('SDK', here.sdk.code, state.sdk.code)] : []),
  ...(wanted(RELEASE_ONLY.CLI) && here.cli.code !== state.cli.code ? [releaseDrift('CLI', here.cli.code, state.cli.code)] : []),
  ...(wanted(RELEASE_ONLY.PYTHON) && here.python.code !== state.python.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.PYTHON], here.python.code, state.python.code)]
    : []),
  ...(wanted(RELEASE_ONLY.RUBY) && here.ruby.code !== state.ruby.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.RUBY], here.ruby.code, state.ruby.code)]
    : []),
  ...(wanted(RELEASE_ONLY.GO) && here.go.code !== state.go.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.GO], here.go.code, state.go.code)]
    : []),
  ...(wanted(RELEASE_ONLY.PHP) && here.php.code !== state.php.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.PHP], here.php.code, state.php.code)]
    : []),
  ...(wanted(RELEASE_ONLY.LARAVEL) && here.laravel.code !== state.laravel.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.LARAVEL], here.laravel.code, state.laravel.code)]
    : []),
  ...(wanted(RELEASE_ONLY.JAVA) && here.java.code !== state.java.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.JAVA], here.java.code, state.java.code)]
    : []),
  ...(wanted(RELEASE_ONLY.DOTNET) && here.dotnet.code !== state.dotnet.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.DOTNET], here.dotnet.code, state.dotnet.code)]
    : []),
  ...(wanted(RELEASE_ONLY.RUST) && here.rust.code !== state.rust.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.RUST], here.rust.code, state.rust.code)]
    : []),
  ...(wanted(RELEASE_ONLY.SERVER) && here.server.code !== state.server.code
    ? [releaseDrift(RELEASE_NAMES[RELEASE_ONLY.SERVER], here.server.code, state.server.code)]
    : []),
]
if (drifts.length > 0 && publishing) fail(drifts.join(' Also, '))
for (const drift of drifts) console.warn(`Note: ${drift}`)
const sdk = wanted(RELEASE_ONLY.SDK) && releasing('SDK', state.sdk)
const cli = wanted(RELEASE_ONLY.CLI) && releasing('CLI', state.cli)
const python = wanted(RELEASE_ONLY.PYTHON) && releasing(RELEASE_NAMES[RELEASE_ONLY.PYTHON], state.python)
const ruby = wanted(RELEASE_ONLY.RUBY) && releasing(RELEASE_NAMES[RELEASE_ONLY.RUBY], state.ruby)
const goModule = wanted(RELEASE_ONLY.GO) && releasing(RELEASE_NAMES[RELEASE_ONLY.GO], state.go)
const phpPackage = wanted(RELEASE_ONLY.PHP) && releasing(RELEASE_NAMES[RELEASE_ONLY.PHP], state.php)
const laravelPackage =
  wanted(RELEASE_ONLY.LARAVEL) && releasing(RELEASE_NAMES[RELEASE_ONLY.LARAVEL], state.laravel)
const javaPackage = wanted(RELEASE_ONLY.JAVA) && releasing(RELEASE_NAMES[RELEASE_ONLY.JAVA], state.java)
const dotnetPackage =
  wanted(RELEASE_ONLY.DOTNET) && releasing(RELEASE_NAMES[RELEASE_ONLY.DOTNET], state.dotnet)
const rustPackage = wanted(RELEASE_ONLY.RUST) && releasing(RELEASE_NAMES[RELEASE_ONLY.RUST], state.rust)
const serverPackage =
  wanted(RELEASE_ONLY.SERVER) && releasing(RELEASE_NAMES[RELEASE_ONLY.SERVER], state.server)
if (
  !sdk &&
  !cli &&
  !python &&
  !ruby &&
  !goModule &&
  !phpPackage &&
  !laravelPackage &&
  !javaPackage &&
  !dotnetPackage &&
  !rustPackage &&
  !serverPackage
) {
  fail(releaseNothing(only))
}
const composed = phpPackage || laravelPackage
const python3 = python ? (Bun.which('python3', { PATH: plainPath }) ?? fail(RELEASE_NO_PYTHON)) : ''
const rubyCommand = ruby ? (Bun.which('ruby', { PATH: plainPath }) ?? fail(RELEASE_NO_RUBY)) : ''
const gemCommand = ruby ? (Bun.which('gem', { PATH: plainPath }) ?? fail(RELEASE_NO_RUBY)) : ''
const goCommand = goModule ? (Bun.which('go', { PATH: plainPath }) ?? fail(RELEASE_NO_GO)) : ''
const gofmtCommand = goModule ? (Bun.which('gofmt', { PATH: plainPath }) ?? fail(RELEASE_NO_GO)) : ''
const phpCommand = composed ? (Bun.which('php', { PATH: plainPath }) ?? fail(RELEASE_NO_PHP)) : ''
const composerCommand = composed ? (Bun.which('composer', { PATH: plainPath }) ?? fail(RELEASE_NO_PHP)) : ''
const javaTool = (name: string): string => {
  const home = process.env[RELEASE_JAVA_HOME_ENV] ?? ''
  const held = home ? join(home, RELEASE_JAVA_BIN, name) : ''
  if (held && existsSync(held)) return held
  return Bun.which(name, { PATH: plainPath }) ?? fail(RELEASE_NO_JAVA)
}
const javaCommand = javaPackage ? javaTool('java') : ''
const javacCommand = javaPackage ? javaTool('javac') : ''
const mavenCommand = javaPackage ? (Bun.which('mvn', { PATH: plainPath }) ?? fail(RELEASE_NO_JAVA)) : ''
const dotnetTool = (): string => {
  const home = process.env[RELEASE_DOTNET_ROOT_ENV] ?? ''
  const held = home ? join(home, 'dotnet') : ''
  if (held && existsSync(held)) return held
  return Bun.which('dotnet', { PATH: plainPath }) ?? fail(RELEASE_NO_DOTNET)
}
const dotnetCommand = dotnetPackage ? dotnetTool() : ''
const cargoCommand = rustPackage ? (Bun.which('cargo', { PATH: plainPath }) ?? fail(RELEASE_NO_RUST)) : ''
if (Date.parse(state.securityExpires) - Date.now() < SECURITY_TXT_RENEW_DAYS * RELEASE_DAY_MS) {
  fail(`security.txt expires on ${state.securityExpires}. Move SECURITY_TXT_EXPIRES in apps/api/src/constants/security-txt.ts a year ahead first.`)
}
for (const step of RELEASE_CHECK_STEPS) run(step, folder)

const tarballFolder = mkdtempSync(join(tmpdir(), RELEASE_TARBALLS_PREFIX))
leftovers.add(tarballFolder)
const pythonBuilt = (): string[] => {
  run(RELEASE_PYTHON_E2E, folder)
  const tools = join(folder, RELEASE_PYTHON_TOOLS)
  const tried = join(folder, RELEASE_PYTHON_SMOKE)
  const step = (label: string, command: string[]): string =>
    run({ label, command, folder, env: RELEASE_PYTHON_ENV }, '')
  step('Make a Python environment to build in', [python3, '-m', 'venv', tools])
  step('Install the Python build tool', [join(tools, RELEASE_PYTHON_BIN, 'pip'), 'install', '--quiet', '--disable-pip-version-check', RELEASE_PYTHON_BUILD])
  step('Build the Python SDK', [join(tools, RELEASE_PYTHON_BIN, 'python'), '-m', RELEASE_PYTHON_BUILD, '--outdir', tarballFolder, RELEASE_PYTHON_FOLDER])
  const files = readdirSync(tarballFolder)
    .filter((name) => RELEASE_PYTHON_FILES.test(name))
    .map((name) => join(tarballFolder, name))
  const wheel = files.find((file) => file.endsWith(RELEASE_PYTHON_WHEEL)) ?? fail('the Python build made no wheel.')
  step('Make a Python environment to install it in', [python3, '-m', 'venv', tried])
  step('Install the wheel', [join(tried, RELEASE_PYTHON_BIN, 'pip'), 'install', '--quiet', '--disable-pip-version-check', '--no-index', wheel])
  const version = step('Import it', [join(tried, RELEASE_PYTHON_BIN, 'python'), '-c', RELEASE_PYTHON_VERSION]).trim()
  if (version !== state.python.code) fail(`the built Python SDK says ${version}, not ${state.python.code}.`)
  step('Run its unit tests on the wheel', [join(tried, RELEASE_PYTHON_BIN, 'python'), '-m', 'unittest', 'discover', '-s', join(folder, RELEASE_PYTHON_FOLDER, 'tests')])
  return files
}

const rubyBuilt = (): string[] => {
  run(RELEASE_RUBY_E2E, folder)
  const gems = join(folder, RELEASE_RUBY_GEMS)
  const gem = join(tarballFolder, releaseRubyGem(state.ruby.code))
  const step = (label: string, command: string[], env: Record<string, string> = {}): string =>
    run({ label, command, folder: join(folder, RELEASE_RUBY_FOLDER), env: { ...RELEASE_RUBY_ENV, ...env } }, '')
  step('Build the Ruby SDK', [gemCommand, 'build', RELEASE_RUBY_GEMSPEC, '--output', gem])
  const bundled = step('Find the gems that come with Ruby', [rubyCommand, '-e', RELEASE_RUBY_GEM_PATH]).trim()
  step('Install the gem alone', [gemCommand, 'install', '--local', '--no-document', '--install-dir', gems, gem])
  const alone = { GEM_HOME: gems, GEM_PATH: [gems, bundled].join(delimiter) }
  const [version = '', home = ''] = step('Load it', [rubyCommand, '-e', RELEASE_RUBY_LOADED], alone).trim().split(' ')
  if (version !== state.ruby.code) fail(`the built Ruby SDK says ${version}, not ${state.ruby.code}.`)
  if (!home.startsWith(gems)) fail(`the Ruby SDK loaded from ${home || 'nowhere'}, not from the gem it built.`)
  step('Run its unit tests on the gem', [rubyCommand, ...RELEASE_RUBY_TESTS], alone)
  return [gem]
}

const goBuilt = (): string[] => {
  run(RELEASE_GO_E2E, folder)
  const copy = join(tarballFolder, RELEASE_GO_COPY)
  cpSync(join(folder, RELEASE_GO_FOLDER), copy, { recursive: true })
  if (!readFileSync(join(copy, RELEASE_GO_MODULE_FILE), 'utf8').startsWith(RELEASE_GO_MODULE_LINE)) {
    fail(`the Go module in ${copy} does not start with ${RELEASE_GO_MODULE_LINE.trim()}.`)
  }
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where, env: RELEASE_GO_ENV }, '')
  const unformatted = step('Check that every Go file is formatted', [gofmtCommand, '-l', '.'], copy).trim()
  if (unformatted) fail(`gofmt would change ${unformatted.split('\n').join(', ')}.`)
  step('Vet the Go module', [goCommand, 'vet', './...'], copy)
  step('Run its unit tests on the copy', [goCommand, 'test', '-count=1', './...'], copy)
  const smoke = join(folder, RELEASE_GO_SMOKE)
  mkdirSync(smoke, { recursive: true })
  writeFileSync(join(smoke, RELEASE_GO_MODULE_FILE), releaseGoSmokeModule(state.go.code, copy))
  writeFileSync(join(smoke, RELEASE_GO_SMOKE_FILE), RELEASE_GO_SMOKE_MAIN)
  const version = step('Build a program that imports it', [goCommand, 'run', '.'], smoke).trim()
  if (version !== state.go.code) fail(`the Go SDK says ${version}, not ${state.go.code}.`)
  return [copy]
}

const phpBuilt = (): string[] => {
  run(RELEASE_PHP_E2E, folder)
  const copy = join(tarballFolder, RELEASE_PHP_COPY)
  cpSync(join(folder, RELEASE_PHP_FOLDER), copy, { recursive: true })
  const manifest = JSON.parse(readFileSync(join(copy, RELEASE_PHP_MANIFEST), 'utf8')) as ReleasePhpManifest
  if (manifest.name !== PRODUCT_PACKAGIST_PACKAGE) {
    fail(`the PHP package in ${copy} is named ${manifest.name ?? 'nothing'}, not ${PRODUCT_PACKAGIST_PACKAGE}.`)
  }
  const env = { ...RELEASE_PHP_ENV, COMPOSER_HOME: join(folder, RELEASE_PHP_HOME) }
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where, env }, '')
  step('Check the manifest of the PHP SDK', [composerCommand, ...RELEASE_PHP_VALIDATE], copy)
  step('Run its unit tests on the copy', [phpCommand, RELEASE_PHP_TESTS], copy)
  const smoke = join(folder, RELEASE_PHP_SMOKE)
  mkdirSync(smoke, { recursive: true })
  writeFileSync(join(smoke, RELEASE_PHP_MANIFEST), releasePhpSmokeManifest(state.php.code, copy))
  step('Install it with Composer into a project of its own', [composerCommand, ...RELEASE_PHP_INSTALL], smoke)
  const [version = '', home = ''] = step('Load it', [phpCommand, '-r', RELEASE_PHP_VERSION], smoke).trim().split(' ')
  if (version !== state.php.code) fail(`the PHP SDK says ${version}, not ${state.php.code}.`)
  if (!home.startsWith(realpathSync(smoke))) fail(`the PHP SDK loaded from ${home || 'nowhere'}, not from the project Composer installed it in.`)
  step('Run its unit tests on the installed package', [phpCommand, join(copy, RELEASE_PHP_TESTS), join(smoke, RELEASE_PHP_AUTOLOAD)], smoke)
  return [copy]
}

const laravelBuilt = (): string[] => {
  const copy = join(tarballFolder, RELEASE_LARAVEL_COPY)
  cpSync(join(folder, RELEASE_LARAVEL_FOLDER), copy, { recursive: true })
  run(RELEASE_LARAVEL_E2E, folder)
  const manifest = JSON.parse(readFileSync(join(copy, RELEASE_PHP_MANIFEST), 'utf8')) as ReleaseLaravelManifest
  if (manifest.name !== PRODUCT_LARAVEL_PACKAGE) {
    fail(`the Laravel package in ${copy} is named ${manifest.name ?? 'nothing'}, not ${PRODUCT_LARAVEL_PACKAGE}.`)
  }
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where, env: RELEASE_LARAVEL_ENV }, '')
  step('Check the manifest of the Laravel package', [composerCommand, ...RELEASE_PHP_VALIDATE], copy)
  const smoke = join(folder, RELEASE_LARAVEL_SMOKE)
  mkdirSync(smoke, { recursive: true })
  writeFileSync(
    join(smoke, RELEASE_PHP_MANIFEST),
    releaseLaravelSmokeManifest(state.laravel.code, state.php.code, copy, join(folder, RELEASE_PHP_FOLDER), manifest),
  )
  cpSync(join(copy, RELEASE_LARAVEL_TESTS), join(smoke, RELEASE_LARAVEL_TESTS), { recursive: true })
  cpSync(join(copy, RELEASE_LARAVEL_SUITES), join(smoke, RELEASE_LARAVEL_SUITES))
  step('Install it with Composer into a project of its own, with Laravel', [composerCommand, ...RELEASE_LARAVEL_INSTALL], smoke)
  const [version = '', home = ''] = step('Load it', [phpCommand, '-r', RELEASE_LARAVEL_VERSION], smoke).trim().split(' ')
  if (version !== state.laravel.code) fail(`the Laravel package says ${version}, not ${state.laravel.code}.`)
  if (!home.startsWith(realpathSync(smoke))) fail(`the Laravel package loaded from ${home || 'nowhere'}, not from the project Composer installed it in.`)
  step('Run its unit tests on the installed package', [phpCommand, ...RELEASE_LARAVEL_UNIT], smoke)
  return [copy]
}

const serverBuilt = (): string => {
  run(RELEASE_SERVER_BUILD, folder)
  const tarball = packed(
    'Pack the server',
    join(folder, RELEASE_SERVER_FOLDER, RELEASE_PACKAGE_FOLDER),
    tarballFolder,
  )
  const project = join(folder, RELEASE_SERVER_SMOKE)
  mkdirSync(project, { recursive: true })
  writeFileSync(join(project, RELEASE_MANIFEST_FILE), RELEASE_SERVER_MANIFEST)
  run(
    { label: 'Install the server with Bun into a project of its own', command: ['bun', 'add', tarball], folder: project },
    '',
  )
  const version = run(
    { label: 'Ask the installed server for its version', command: ['bun', RELEASE_SERVER_PROGRAM, RELEASE_SERVER_VERSION_WORD], folder: project },
    '',
  ).trim()
  if (version !== state.server.code) fail(`the packed server says ${version}, not ${state.server.code}.`)
  return tarball
}

const serverAnswered = async (): Promise<void> => {
  const project = join(folder, RELEASE_SERVER_SMOKE)
  const probe = Bun.serve({ port: 0, fetch: () => new Response(null) })
  const port = probe.port ?? 0
  await probe.stop(true)
  process.stdout.write('Start the installed server and open it... ')
  const started = Bun.spawn(RELEASE_SERVER_START, {
    cwd: project,
    env: { ...plain, ...releaseServerEnv(port, join(project, RELEASE_SERVER_DATA)) },
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const origin = releaseServerOrigin(port)
  const asked = async (path: string): Promise<Response | null> => fetch(`${origin}${path}`).catch(() => null)
  let healthy = false
  for (let tries = 0; tries < RELEASE_SERVER_HEALTH_TRIES && !healthy; tries += 1) {
    await Bun.sleep(RELEASE_SERVER_HEALTH_WAIT_MS)
    healthy = (await asked(API_PATHS.DASHBOARD_HEALTH))?.ok === true
  }
  const page = healthy ? await asked(API_PATHS.ROOT) : null
  const drawn = page?.ok === true && RELEASE_SERVER_PAGE.test(await page.text())
  started.kill()
  await started.exited
  if (!healthy || !drawn) {
    console.log('failed')
    const said = `${await new Response(started.stdout).text()}${await new Response(started.stderr).text()}`
    console.error(said.trim().split('\n').slice(-40).join('\n'))
    fail(
      healthy
        ? 'the packed server answers its health check but serves no dashboard.'
        : 'the packed server did not answer its health check.',
    )
  }
  console.log('ok')
}

const javaSources = (base: string): string[] =>
  (readdirSync(base, { recursive: true }) as string[])
    .filter((file) => file.endsWith(SDK_JAVA_EXTENSION))
    .map((file) => join(base, file))

const javaBuilt = (): string[] => {
  run(RELEASE_JAVA_E2E, folder)
  const source = join(folder, RELEASE_JAVA_FOLDER)
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where }, '')
  step('Build the Java SDK with Maven', [mavenCommand, ...RELEASE_JAVA_BUILD], source)
  const copy = join(tarballFolder, RELEASE_JAVA_COPY)
  mkdirSync(copy, { recursive: true })
  const base = `${PRODUCT_MAVEN_ARTIFACT}-${state.java.code}`
  for (const ending of RELEASE_JAVA_BUILT) {
    const built = join(source, RELEASE_JAVA_TARGET, `${base}${ending}`)
    if (!existsSync(built)) fail(`Maven did not build ${base}${ending}.`)
    cpSync(built, join(copy, `${base}${ending}`))
  }
  cpSync(join(source, RELEASE_JAVA_MANIFEST), join(copy, `${base}${RELEASE_JAVA_POM}`))
  const jar = join(copy, `${base}${RELEASE_JAVA_JAR}`)
  const smoke = join(folder, RELEASE_JAVA_SMOKE)
  mkdirSync(smoke, { recursive: true })
  writeFileSync(join(smoke, RELEASE_JAVA_SMOKE_FILE), RELEASE_JAVA_SMOKE_MAIN)
  step(
    'Compile a program against the jar, in a project of its own',
    [javacCommand, '-cp', jar, '-d', smoke, join(smoke, RELEASE_JAVA_SMOKE_FILE)],
    smoke,
  )
  const [version = '', home = ''] = step(
    'Run it',
    [javaCommand, '-cp', [jar, smoke].join(delimiter), RELEASE_JAVA_SMOKE_CLASS],
    smoke,
  )
    .trim()
    .split(' ')
  if (version !== state.java.code) fail(`the Java SDK says ${version}, not ${state.java.code}.`)
  if (!home.endsWith(`${base}${RELEASE_JAVA_JAR}`)) {
    fail(`the Java SDK loaded from ${home || 'nowhere'}, not from the jar Maven built.`)
  }
  const tests = join(smoke, RELEASE_JAVA_TESTS_OUT)
  step(
    'Compile its unit tests against the jar',
    [
      javacCommand,
      '--release',
      SDK_JAVA_FLOOR,
      '-cp',
      jar,
      '-d',
      tests,
      ...javaSources(join(source, RELEASE_JAVA_TESTS)),
    ],
    source,
  )
  step(
    'Run its unit tests on the jar',
    [javaCommand, '-cp', [jar, tests].join(delimiter), RELEASE_JAVA_SUITE, source],
    source,
  )
  return [copy]
}

const dotnetBuilt = (): string[] => {
  run(RELEASE_DOTNET_E2E, folder)
  const source = join(folder, RELEASE_DOTNET_FOLDER)
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where, env: RELEASE_DOTNET_ENV }, '')
  const copy = join(tarballFolder, RELEASE_DOTNET_COPY)
  mkdirSync(copy, { recursive: true })
  step(
    'Pack the .NET SDK',
    [
      dotnetCommand,
      ...RELEASE_DOTNET_PACK,
      RELEASE_DOTNET_PROJECT,
      '-o',
      copy,
      '--artifacts-path',
      join(folder, RELEASE_DOTNET_ARTIFACTS),
    ],
    source,
  )
  const name = `${PRODUCT_NUGET_PACKAGE}.${state.dotnet.code}${RELEASE_DOTNET_PACKAGE_ENDING}`
  const packed = join(copy, name)
  if (!existsSync(packed)) fail(`dotnet did not pack ${name}.`)
  const smoke = join(folder, RELEASE_DOTNET_SMOKE)
  mkdirSync(smoke, { recursive: true })
  writeFileSync(join(smoke, RELEASE_DOTNET_SMOKE_PROJECT), releaseDotnetSmokeProject(state.dotnet.code, copy))
  writeFileSync(join(smoke, RELEASE_DOTNET_SMOKE_FILE), RELEASE_DOTNET_SMOKE_MAIN)
  const [version = '', home = ''] = step(
    'Install the package into a project of its own and run it',
    [dotnetCommand, ...RELEASE_DOTNET_RUN],
    smoke,
  )
    .trim()
    .split('\n')
    .at(-1)!
    .split(' ')
  if (version !== state.dotnet.code) fail(`the .NET SDK says ${version}, not ${state.dotnet.code}.`)
  if (!home.startsWith(realpathSync(smoke))) {
    fail(`the .NET SDK loaded from ${home || 'nowhere'}, not from the project it was installed in.`)
  }
  const installed = join(
    smoke,
    RELEASE_DOTNET_PACKAGES,
    PRODUCT_NUGET_PACKAGE.toLowerCase(),
    state.dotnet.code,
    name.toLowerCase(),
  )
  if (!existsSync(installed)) fail(`the project did not install ${name} from ${copy}.`)
  return [packed]
}

const rustBuilt = (): string[] => {
  run(RELEASE_RUST_E2E, folder)
  const source = join(folder, RELEASE_RUST_FOLDER)
  const target = join(source, RELEASE_RUST_TARGET)
  const step = (label: string, command: string[], where: string): string =>
    run({ label, command, folder: where, env: { ...RELEASE_RUST_ENV, CARGO_TARGET_DIR: target } }, '')
  step('Pack the Rust SDK', [cargoCommand, ...RELEASE_RUST_PACK], source)
  const name = `${PRODUCT_CRATE}-${state.rust.code}`
  const built = join(target, RELEASE_RUST_PACKED, `${name}${RELEASE_RUST_PACKAGE_ENDING}`)
  if (!existsSync(built)) fail(`cargo did not pack ${name}${RELEASE_RUST_PACKAGE_ENDING}.`)
  const copy = join(tarballFolder, RELEASE_RUST_COPY)
  mkdirSync(copy, { recursive: true })
  const packed = join(copy, `${name}${RELEASE_RUST_PACKAGE_ENDING}`)
  cpSync(built, packed)
  const smoke = join(folder, RELEASE_RUST_SMOKE)
  const unpacked = join(smoke, RELEASE_RUST_SMOKE_CRATE)
  mkdirSync(unpacked, { recursive: true })
  step('Unpack the crate', [...RELEASE_RUST_UNPACK, packed], unpacked)
  const crate = join(unpacked, name)
  const stray = RELEASE_RUST_LEFT_OUT.filter((entry) => existsSync(join(crate, entry)))
  if (stray.length > 0) fail(`the crate carries ${stray.join(', ')}, which is not part of the SDK.`)
  step('Run the tests of the crate as it was packed', [cargoCommand, ...RELEASE_RUST_TEST], crate)
  const app = join(smoke, RELEASE_RUST_SMOKE_APP)
  mkdirSync(dirname(join(app, RELEASE_RUST_SMOKE_FILE)), { recursive: true })
  writeFileSync(join(app, SDK_RUST_MANIFEST), releaseRustSmokeProject(crate))
  writeFileSync(join(app, RELEASE_RUST_SMOKE_FILE), RELEASE_RUST_SMOKE_MAIN)
  const version = step('Build a program on the packed crate and run it', [cargoCommand, ...RELEASE_RUST_RUN], app)
    .trim()
    .split('\n')
    .at(-1)
  if (version !== state.rust.code) fail(`the Rust SDK says ${version}, not ${state.rust.code}.`)
  return [packed]
}

const tarballs: ReleasePacked = {
  sdk: sdk ? packed('Pack the SDK', join(folder, RELEASE_SDK_FOLDER, RELEASE_PACKAGE_FOLDER), tarballFolder) : null,
  cli: cli ? packed('Pack the CLI', join(folder, RELEASE_CLI_FOLDER, RELEASE_PACKAGE_FOLDER), tarballFolder) : null,
  python: python ? pythonBuilt() : [],
  ruby: ruby ? rubyBuilt() : [],
  go: goModule ? goBuilt() : [],
  php: phpPackage ? phpBuilt() : [],
  laravel: laravelPackage ? laravelBuilt() : [],
  java: javaPackage ? javaBuilt() : [],
  dotnet: dotnetPackage ? dotnetBuilt() : [],
  rust: rustPackage ? rustBuilt() : [],
  server: serverPackage ? serverBuilt() : null,
}
if (tarballs.server) await serverAnswered()
const smoke = mkdtempSync(join(tmpdir(), RELEASE_SMOKE_PREFIX))
leftovers.add(smoke)
writeFileSync(join(smoke, RELEASE_MANIFEST_FILE), RELEASE_SMOKE_MANIFEST)
writeFileSync(join(smoke, RELEASE_SMOKE_TYPES_FILE), RELEASE_SMOKE_TYPES)
const installed = [tarballs.sdk, tarballs.cli].flatMap((tarball) => (tarball ? [tarball] : []))
if (installed.length > 0) {
  run({ label: 'Install the tarballs', command: ['npm', 'install', '--no-audit', '--no-fund', ...installed], folder: smoke }, '')
}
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
  if (tarballs.server) {
    published('server', tarballs.server, PRODUCT_SERVER_PACKAGE, state.server.code, npmrc, anonymous)
  }
}

console.log(releaseSummary(commit, state, tarballs, publishing).join('\n'))
if (!publishing) leftovers.delete(tarballFolder)
