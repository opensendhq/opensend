import { SYSTEM_PATHS } from '@/constants/system-paths'
import {
  ROUTE_STUB_CHECK_FLAG,
  ROUTE_STUB_ENTRIES,
  ROUTE_STUB_EXTENSION,
  ROUTE_STUB_PACKAGE,
  ROUTE_STUB_ROUTES_COMMAND,
  ROUTE_STUB_SHAPE,
} from '@/constants/scripts'
import type { RouteStubNode } from '@/types/interfaces/scripts'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const appDir = process.cwd()
const packageDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes(ROUTE_STUB_CHECK_FLAG)
const transpiler = new Bun.Transpiler({ loader: 'tsx' })

const filesOf = (nodes: RouteStubNode[]): string[] =>
  nodes.flatMap((node) => [...(node.file ? [node.file] : []), ...filesOf(node.children ?? [])])

const moduleOf = (file: string): string =>
  `${ROUTE_STUB_PACKAGE}/${SYSTEM_PATHS.APP_DIR}/${file.replace(ROUTE_STUB_EXTENSION, '')}`

const stubFor = (file: string): string => {
  const source = readFileSync(join(packageDir, SYSTEM_PATHS.APP_DIR, file), 'utf8')
  const module = moduleOf(file)
  const names = transpiler.scan(source).exports
  if (names.length === 0) return `import '${module}'\n`
  if (names.length === 1) return `export { ${names[0]} } from '${module}'\n`
  return `export {\n${names.map((name) => `  ${name},\n`).join('')}} from '${module}'\n`
}

const isStub = (path: string): boolean => {
  const module = moduleOf(relative(join(appDir, SYSTEM_PATHS.APP_DIR), path))
  const text = readFileSync(path, 'utf8').trim()
  if (text === `import '${module}'`) return true
  return ROUTE_STUB_SHAPE.test(text) && text.endsWith(`} from '${module}'`)
}

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const problems: string[] = []
const written: string[] = []
const stubs = new Set<string>()

const place = (file: string, routed: boolean) => {
  const own = join(appDir, SYSTEM_PATHS.APP_DIR, file)
  const shared = join(packageDir, SYSTEM_PATHS.APP_DIR, file)
  if (!existsSync(shared)) {
    if (!existsSync(own) && routed) problems.push(`${file} is in the route table and in neither tree`)
    return
  }
  if (existsSync(own) && !isStub(own)) {
    if (!ROUTE_STUB_ENTRIES.includes(file)) {
      problems.push(`${file} is in this app and in the shared package`)
    }
    return
  }
  stubs.add(own)
  const next = stubFor(file)
  if (existsSync(own) && readFileSync(own, 'utf8') === next) return
  written.push(file)
  if (check) return
  mkdirSync(dirname(own), { recursive: true })
  writeFileSync(own, next)
}

for (const file of ROUTE_STUB_ENTRIES) place(file, false)

const table = Bun.spawnSync(ROUTE_STUB_ROUTES_COMMAND, { cwd: appDir, stderr: 'inherit' })

if (table.exitCode !== 0) {
  console.error('route stubs: react-router could not print the route table, so the routes were not written')
  process.exit(1)
}

for (const file of new Set(filesOf(JSON.parse(table.stdout.toString())))) place(file, true)

const stale = walk(join(appDir, SYSTEM_PATHS.APP_DIR)).filter(
  (path) => ROUTE_STUB_EXTENSION.test(path) && !stubs.has(path) && isStub(path) && !path.endsWith('routes.ts'),
)

if (!check) for (const path of stale) rmSync(path)

const where = relative(join(packageDir, '..', '..'), appDir)

if (problems.length > 0) {
  console.error(`route stubs: ${where} cannot be completed.\n  ${problems.join('\n  ')}`)
  process.exit(1)
}

if (check && (written.length > 0 || stale.length > 0)) {
  console.error(
    `route stubs: ${where} is out of step with the route table (${written.length} to write, ${stale.length} to remove). Run bun run routes there and commit the result.`,
  )
  process.exit(1)
}

console.log(
  `route stubs: ${where} has ${stubs.size} shared routes, ${written.length} written and ${stale.length} removed`,
)
