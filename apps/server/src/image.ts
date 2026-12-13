import {
  PRODUCT_IMAGE,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SITE_URL,
} from '@repo/api/constants/product-config'
import {
  SERVER_IMAGE_BRANCH,
  SERVER_IMAGE_BUILDER,
  SERVER_IMAGE_BUILDER_WORDS,
  SERVER_IMAGE_CHECK_TARGET,
  SERVER_IMAGE_DOCKERFILE,
  SERVER_IMAGE_FAILED,
  SERVER_IMAGE_PUSH_FAILED,
  SERVER_IMAGE_LABEL_PREFIX,
  SERVER_IMAGE_LATEST_TAG,
  SERVER_IMAGE_MANIFEST,
  SERVER_IMAGE_MODES,
  SERVER_IMAGE_PLATFORM_GAP,
  SERVER_IMAGE_PLATFORMS,
  SERVER_IMAGE_PUBLISHED,
  SERVER_IMAGE_REMOTE,
  SERVER_IMAGE_REMOTE_BRANCH,
  SERVER_IMAGE_ROOT_WORDS,
  SERVER_IMAGE_SILENT,
  SERVER_IMAGE_START_WORDS,
  SERVER_IMAGE_USAGE,
} from '#server/constants/server-image'
import type { ServerImageManifest } from '#server/types/interfaces/server-image'

const said = (words: string[]): string => {
  const done = Bun.spawnSync(words, { stderr: 'inherit' })
  if (done.exitCode !== 0) throw new Error(`${words.join(' ')} failed`)
  return done.stdout.toString().trim()
}

const stop = (lines: string[]): never => {
  for (const line of lines) console.error(line)
  process.exit(1)
}

const mode = process.argv[2]
if (mode !== SERVER_IMAGE_MODES.CHECK && mode !== SERVER_IMAGE_MODES.PUBLISH) stop(SERVER_IMAGE_USAGE)

const root = said(SERVER_IMAGE_ROOT_WORDS)
said(['git', '-C', root, 'fetch', '--quiet', SERVER_IMAGE_REMOTE, SERVER_IMAGE_REMOTE_BRANCH])
const commit = said(['git', '-C', root, 'rev-parse', SERVER_IMAGE_BRANCH])
const manifest: ServerImageManifest = JSON.parse(
  said(['git', '-C', root, 'show', `${commit}:${SERVER_IMAGE_MANIFEST}`]),
)
const versioned = `${PRODUCT_IMAGE}:${manifest.version}`
const labels = Object.entries({
  title: PRODUCT_NAME,
  description: manifest.description,
  version: manifest.version,
  revision: commit,
  source: PRODUCT_REPOSITORY_URL,
  url: PRODUCT_SITE_URL,
  licenses: manifest.license,
}).flatMap(([name, value]) => ['--label', `${SERVER_IMAGE_LABEL_PREFIX}${name}=${value}`])

const publishing = mode === SERVER_IMAGE_MODES.PUBLISH
if (publishing) {
  const builder = Bun.spawnSync(SERVER_IMAGE_BUILDER_WORDS, { stderr: 'pipe' })
  const offered = builder.stdout.toString()
  const missing = SERVER_IMAGE_PLATFORMS.split(SERVER_IMAGE_PLATFORM_GAP).filter(
    (platform) => !offered.includes(platform),
  )
  if (builder.exitCode !== 0 || missing.length > 0) stop([...missing, SERVER_IMAGE_BUILDER])
  const held = Bun.spawnSync(['docker', 'buildx', 'imagetools', 'inspect', versioned], { stderr: 'ignore' })
  if (held.exitCode === 0) stop([versioned, SERVER_IMAGE_PUBLISHED])
}

console.log(`${publishing ? 'publishing' : 'checking'} ${versioned} from ${commit}`)
const archive = Bun.spawn(['git', '-C', root, 'archive', '--format=tar', commit], { stdout: 'pipe' })
const target = publishing
  ? [
      '--platform',
      SERVER_IMAGE_PLATFORMS,
      '--push',
      '--tag',
      versioned,
      '--tag',
      `${PRODUCT_IMAGE}:${SERVER_IMAGE_LATEST_TAG}`,
    ]
  : SERVER_IMAGE_CHECK_TARGET
const build = Bun.spawn(
  ['docker', 'buildx', 'build', '--file', SERVER_IMAGE_DOCKERFILE, ...labels, ...target, '-'],
  { stdin: archive.stdout, stdout: 'inherit', stderr: 'inherit' },
)
if ((await build.exited) !== 0) stop([publishing ? SERVER_IMAGE_PUSH_FAILED : SERVER_IMAGE_FAILED])

if (publishing) {
  console.log(said(['docker', 'buildx', 'imagetools', 'inspect', versioned]))
} else {
  const started = Bun.spawnSync(SERVER_IMAGE_START_WORDS, { stderr: 'inherit' })
  if (started.exitCode !== 0) stop([SERVER_IMAGE_SILENT])
  console.log(`${versioned} builds and starts: ${started.stdout.toString().trim()}`)
}
