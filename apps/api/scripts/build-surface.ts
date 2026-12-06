import {
  DASHBOARD_SDK_TYPES_FILE,
  DASHBOARD_SURFACE_FILE,
  DASHBOARD_SURFACE_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import {
  DASHBOARD_SURFACE_PARTS,
  DASHBOARD_SURFACE_STATE_COMMAND,
  DASHBOARD_SURFACE_STATE_FOLDER,
} from '#api/constants/dashboard-surfaces'
import { valuesOf } from '#api/constants/sets'
import {
  dashboardSurface,
  publishedSurface,
  surfaceFolder,
  surfaceWithPart,
} from '#api/testing/surface'
import type { DashboardSurfaceReleaseState } from '#api/types/interfaces/dashboard-surfaces'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const parts = valuesOf(DASHBOARD_SURFACE_PARTS)
const given = process.argv.slice(2)
const part = parts.find((name) => given.length === 1 && name === given[0])
if (!part) {
  console.error(
    `Name the one package that went out: bun run sdk:surface ${parts.join(' or ')}. Each run records that package's part and keeps the other.`,
  )
  process.exit(1)
}

const read = Bun.spawnSync(DASHBOARD_SURFACE_STATE_COMMAND, {
  cwd: resolve(here, DASHBOARD_SURFACE_STATE_FOLDER),
  stdout: 'pipe',
  stderr: 'pipe',
})
if (read.exitCode !== 0) {
  console.error(`The release state could not be read:\n${read.stderr.toString().trim()}`)
  process.exit(1)
}
const state = JSON.parse(read.stdout.toString()) as DashboardSurfaceReleaseState
const version = state[part].released
if (version === null) {
  console.error(
    `The ${part} has no changelog entry with published set, so nothing of it is on npm to record. Record a part once npm serves its version and its entry carries published.`,
  )
  process.exit(1)
}

const current = dashboardSurface()
const codeVersion = part === DASHBOARD_SURFACE_PARTS.SDK ? current.sdk : current.cli
if (codeVersion !== version) {
  console.warn(
    `The code of the ${part} is at ${codeVersion}, past ${version}: what is recorded is the code as it is now, so record on the commit that was released, or check that nothing since changes the surface.`,
  )
}
const surface = surfaceWithPart(part, version, current, publishedSurface())
if (!surface) {
  console.error(
    `There is no recorded SDK part to keep, so record the SDK first: bun run sdk:surface ${DASHBOARD_SURFACE_PARTS.SDK}`,
  )
  process.exit(1)
}

const typesRoot = resolve(here, '../../../packages/opensend/types/interfaces')
const folder = surfaceFolder()

mkdirSync(folder, { recursive: true })
writeFileSync(join(folder, DASHBOARD_SURFACE_FILE), `${JSON.stringify(surface, null, 2)}\n`)
if (part === DASHBOARD_SURFACE_PARTS.SDK) {
  copyFileSync(
    join(typesRoot, DASHBOARD_SDK_TYPES_FILE),
    join(folder, DASHBOARD_SURFACE_TYPES_FILE),
  )
}
const commandLine = surface.commandLine
  ? `the CLI ${surface.cli} with ${surface.commandLine.commands.length} commands`
  : 'no CLI part'
console.log(
  `surface: the ${part} part recorded as ${version}, the newest version its changelog marks published. It holds the SDK ${surface.sdk} with ${surface.methods.length} methods, and ${commandLine}.`,
)
