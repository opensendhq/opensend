import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const STATIC_IMPORT = 'import-statement'
const entry = process.argv[2] ?? ''
const outdir = mkdtempSync(join(tmpdir(), 'web-separation-'))

try {
  const result = await Bun.build({
    entrypoints: [entry],
    outdir,
    splitting: true,
    metafile: true,
    target: 'browser',
    throw: true,
    plugins: [
      {
        name: 'assets-outside',
        setup(build) {
          build.onResolve({ filter: /\.(css|wasm)(\?.*)?$|\?(url|raw|inline)$/ }, (args) => ({
            path: args.path,
            external: true,
          }))
        },
      },
    ],
  })
  const inputs = result.metafile?.inputs ?? {}
  const byPath = new Map(Object.entries(inputs).map(([key, input]) => [resolve(key), input]))
  const seen = new Set([entry])
  const queue = [entry]
  while (queue.length > 0) {
    const file = queue.shift() ?? ''
    for (const edge of byPath.get(file)?.imports ?? []) {
      const target = resolve(edge.path)
      if (edge.kind !== STATIC_IMPORT || edge.external || !byPath.has(target)) continue
      if (seen.has(target)) continue
      seen.add(target)
      queue.push(target)
    }
  }
  console.log(JSON.stringify([...seen]))
} finally {
  rmSync(outdir, { recursive: true, force: true })
}
