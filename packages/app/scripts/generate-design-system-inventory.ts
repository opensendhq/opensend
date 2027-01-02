import { DESIGN_SYSTEM_PATHS } from '@/constants/design-system-paths'
import {
  DESIGN_SYSTEM_COMPONENT_EXTENSION,
  DESIGN_SYSTEM_COMPONENT_NAME_PATTERN,
  DESIGN_SYSTEM_EXPORT_ALIAS_SEPARATOR,
  DESIGN_SYSTEM_EXPORT_DECLARATION_PATTERN,
  DESIGN_SYSTEM_EXPORT_LIST_PATTERN,
  DESIGN_SYSTEM_INVENTORY_CHECK_FLAG,
  DESIGN_SYSTEM_INVENTORY_COMMAND,
  DESIGN_SYSTEM_QUOTED_PATTERN,
  DESIGN_SYSTEM_TYPE_EXPORT_PREFIX,
  DESIGN_SYSTEM_USES_PATTERN,
} from '@/constants/design-system-script'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes(DESIGN_SYSTEM_INVENTORY_CHECK_FLAG)

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

const componentsIn = (dir: string): string[] =>
  walk(dir)
    .filter((path) => path.endsWith(DESIGN_SYSTEM_COMPONENT_EXTENSION))
    .sort()

const exportsOf = (source: string): string[] => {
  const declared = [...source.matchAll(DESIGN_SYSTEM_EXPORT_DECLARATION_PATTERN)].map(
    (match) => match[1] ?? '',
  )
  const listed = [...source.matchAll(DESIGN_SYSTEM_EXPORT_LIST_PATTERN)].flatMap((match) =>
    (match[1] ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0 && !entry.startsWith(DESIGN_SYSTEM_TYPE_EXPORT_PREFIX))
      .map((entry) => entry.split(DESIGN_SYSTEM_EXPORT_ALIAS_SEPARATOR).at(-1) ?? ''),
  )
  const names = [...new Set([...declared, ...listed])].filter((name) => name.length > 0)
  const components = names.filter((name) => DESIGN_SYSTEM_COMPONENT_NAME_PATTERN.test(name))
  return components.length > 0 ? components : names
}

const uiDir = join(packageDir, DESIGN_SYSTEM_PATHS.UI_COMPONENTS_DIR)
const pagesDir = join(packageDir, DESIGN_SYSTEM_PATHS.PAGES_DIR)

const fileOf = (path: string): string =>
  relative(uiDir, path).slice(0, -DESIGN_SYSTEM_COMPONENT_EXTENSION.length).split(sep).join('/')

const componentPaths = componentsIn(uiDir)
const files = componentPaths.map(fileOf)
const exported = componentPaths.map(
  (path) =>
    `  '${fileOf(path)}': [${exportsOf(readFileSync(path, 'utf8'))
      .map((name) => `'${name}'`)
      .join(', ')}],`,
)

const coverage = new Map<string, string>()
const unknown: string[] = []

for (const path of componentsIn(pagesDir)) {
  const page = relative(pagesDir, path).split(sep)[0] ?? ''
  const source = readFileSync(path, 'utf8')
  for (const used of source.matchAll(DESIGN_SYSTEM_USES_PATTERN)) {
    for (const quoted of (used[1] ?? '').matchAll(DESIGN_SYSTEM_QUOTED_PATTERN)) {
      const file = quoted[1] ?? ''
      if (!files.includes(file)) unknown.push(`${relative(packageDir, path)} names ${file}`)
      else if (!coverage.has(file)) coverage.set(file, page)
    }
  }
}

if (unknown.length > 0) {
  console.error(
    `design system: an example names a component file that does not exist.\n  ${unknown.join('\n  ')}`,
  )
  process.exit(1)
}

const covered = [...coverage.entries()].sort(([a], [b]) => a.localeCompare(b))

const next = [
  'export const DESIGN_SYSTEM_COMPONENT_FILES: string[] = [',
  ...files.map((file) => `  '${file}',`),
  ']',
  '',
  'export const DESIGN_SYSTEM_COVERAGE: Record<string, string> = {',
  ...covered.map(([file, page]) => `  '${file}': '${page}',`),
  '}',
  '',
  'export const DESIGN_SYSTEM_COMPONENT_EXPORTS: Record<string, string[]> = {',
  ...exported,
  '}',
  '',
].join('\n')

const target = join(packageDir, DESIGN_SYSTEM_PATHS.INVENTORY_FILE)
const current = existsSync(target) ? readFileSync(target, 'utf8') : ''

if (check && current !== next) {
  console.error(
    `design system: the inventory is out of step with the examples. Run ${DESIGN_SYSTEM_INVENTORY_COMMAND} in apps/design-system and commit the result.`,
  )
  process.exit(1)
}

if (!check && current !== next) writeFileSync(target, next)

console.log(
  `design system: ${files.length} component files, ${covered.length} drawn on ${new Set(coverage.values()).size} pages`,
)
