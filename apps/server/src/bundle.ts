import type { BunPlugin } from 'bun'
import { dirname, join } from 'node:path'
import {
  SERVER_BUNDLE_ALIASED,
  SERVER_BUNDLE_ALIASES,
  SERVER_BUNDLE_MINIFY,
  SERVER_BUNDLE_NAME,
  SERVER_BUNDLE_PLUGIN,
  SERVER_BUNDLE_TARGET,
} from '#server/constants/server-bundle'
import { SERVER_PATHS } from '#server/constants/server-paths'

const aliases: BunPlugin = {
  name: SERVER_BUNDLE_PLUGIN,
  setup(build) {
    build.onResolve({ filter: SERVER_BUNDLE_ALIASED }, (args) => ({
      path: Bun.resolveSync(SERVER_BUNDLE_ALIASES[args.path] ?? args.path, dirname(args.importer)),
    }))
  },
}

const built = await Bun.build({
  entrypoints: [join(import.meta.dir, SERVER_PATHS.BUNDLE_ENTRY)],
  outdir: join(import.meta.dir, SERVER_PATHS.BUNDLE_FOLDER),
  naming: SERVER_BUNDLE_NAME,
  target: SERVER_BUNDLE_TARGET,
  minify: SERVER_BUNDLE_MINIFY,
  plugins: [aliases],
})

if (!built.success) {
  for (const entry of built.logs) console.error(entry)
  process.exit(1)
}
