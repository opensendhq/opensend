import {
  DASHBOARD_SDK_TYPES_FILE,
  DASHBOARD_SURFACE_FILE,
  DASHBOARD_SURFACE_TYPES_FILE,
} from '#api/constants/dashboard-sdk'
import { dashboardSurface, surfaceFolder } from '#api/testing/surface'
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const typesRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../packages/opensend/types/interfaces',
)
const surface = dashboardSurface()
const folder = surfaceFolder()

mkdirSync(folder, { recursive: true })
writeFileSync(join(folder, DASHBOARD_SURFACE_FILE), `${JSON.stringify(surface, null, 2)}\n`)
copyFileSync(join(typesRoot, DASHBOARD_SDK_TYPES_FILE), join(folder, DASHBOARD_SURFACE_TYPES_FILE))
console.log(
  `surface: SDK ${surface.sdk} and CLI ${surface.cli} recorded, with ${surface.methods.length} methods and ${surface.commandLine.commands.length} commands`,
)
