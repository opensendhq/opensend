import { readdir, readFile } from 'node:fs/promises'
import { build, type Plugin } from 'vite'
import { fileURLToPath } from 'node:url'
import { basename } from 'node:path'

const messagesDir = fileURLToPath(new URL('../messages/paraglide/messages/', import.meta.url))

const keyedMessagesPath = fileURLToPath(
  new URL('../client/constants/keyed-messages.ts', import.meta.url),
)

const appDir = fileURLToPath(new URL('.', import.meta.url))

const installedFile = /\/node_modules\//

export const browsers = ['chrome89', 'edge89', 'firefox89', 'safari15']

const messageShape =
  /^const ([\w$]+) = .* \(\((?:inputs = \{\}|(i)), options = \{\}\) => \{\n(?:\tvoid inputs;\n)?\texperimentalStaticLocale \?\? options\.locale \?\? getLocale\(\)\n\treturn \/\*\* @type \{LocalizedString\} \*\/ (\(.*\))\n\}\);\nexport \{ \1 as "([^"]+)" \}$/gm

const messageExport = /^export \{ /gm

const messagesOf = async (): Promise<Map<string, string>> => {
  const files = (await readdir(messagesDir)).filter((file) => file.startsWith('_group_'))
  const sources = await Promise.all(files.map((file) => readFile(`${messagesDir}${file}`, 'utf8')))
  const messages = new Map<string, string>()
  let exported = 0
  for (const source of sources) {
    exported += source.match(messageExport)?.length ?? 0
    for (const [, name, takes = '', text, key = ''] of source.matchAll(messageShape)) {
      messages.set(key, `const ${name} = (${takes}) => ${text}\nexport { ${name} as "${key}" }`)
    }
  }
  if (messages.size === 0 || messages.size !== exported) {
    throw new Error(
      `messages-by-file: read ${messages.size} of ${exported} messages in ${messagesDir}`,
    )
  }
  return messages
}

const messagesImport = "import { m } from '@repo/messages/paraglide/messages'"

const messageUse = /\bm\[\s*(['"])([^'"]+)\1\s*,?\s*\]/g

const messagesWhole = /(?<![\w$'"|/-])(?<!(?<!\.\.)\.)m(?![\w$'":-])/

const messagesOfFile = 'virtual:messages-of/'

export const messagesByFile = (): Plugin => {
  let messages: Promise<Map<string, string>> | null = null
  const named = new Map<string, string[]>()
  return {
    name: 'messages-by-file',
    apply: 'build',
    enforce: 'pre',
    applyToEnvironment: (environment) => environment.name === 'client',
    buildStart() {
      messages = null
      named.clear()
    },
    transform(code, id) {
      if (!code.includes(messagesImport) || installedFile.test(id)) return null
      const rest = code.replace(messagesImport, '').replace(messageUse, '')
      if (messagesWhole.test(rest)) return null
      named.set(id, [...new Set([...code.matchAll(messageUse)].map(([, , key = '']) => key))])
      return {
        code: code.replace(
          messagesImport,
          `import * as m from ${JSON.stringify(messagesOfFile + id)}`,
        ),
        map: null,
      }
    },
    resolveId(source) {
      return source.startsWith(messagesOfFile) ? `\0${source}` : null
    },
    async load(id) {
      const file = id.startsWith(`\0${messagesOfFile}`) && id.slice(messagesOfFile.length + 1)
      if (!file) return null
      messages ??= messagesOf()
      const every = await messages
      const missing = named.get(file)?.find((key) => !every.has(key))
      if (missing) this.error(`${file} asks for the message ${missing}, which is not in en.json`)
      return named
        .get(file)
        ?.map((key) => every.get(key))
        .join('\n')
    },
  }
}

const keyedMessagePrefix = 'errors.dashboard.'

export const keyedMessagesInBuild = (): Plugin => ({
  name: 'keyed-messages-in-build',
  apply: 'build',
  async load(id) {
    if (id !== keyedMessagesPath) return null
    const keys = [...(await messagesOf()).keys()].filter((key) =>
      key.startsWith(keyedMessagePrefix),
    )
    if (keys.length === 0) {
      throw new Error(
        `keyed-messages-in-build: no "${keyedMessagePrefix}" messages in ${messagesDir}`,
      )
    }
    const entries = keys.map((key) => `  ${JSON.stringify(key)}: m[${JSON.stringify(key)}],`)
    return [messagesImport, `export const KEYED_MESSAGES = {\n${entries.join('\n')}\n}`].join('\n')
  },
})

export const pageScript = async (
  entry: string,
  name: string,
): Promise<{ script: string; files: string[] }> => {
  const built = await build({
    root: appDir,
    configFile: false,
    logLevel: 'silent',
    resolve: { tsconfigPaths: true },
    build: {
      write: false,
      target: browsers,
      lib: { entry, formats: ['iife'], name },
    },
  })
  const output = [built].flat().flatMap((result) => ('output' in result ? result.output : []))
  const chunks = output.flatMap((file) => (file.type === 'chunk' ? file : []))
  const script = chunks.map(({ code }) => code.trim()).join('')
  if (!script) throw new Error(`${name}: nothing was built from ${entry}`)
  return { script, files: chunks.flatMap(({ moduleIds }) => moduleIds) }
}

const scriptInPage = (name: string, constant: string, folder: string, file: string): Plugin => {
  const pathOf = (tree: string): string =>
    fileURLToPath(new URL(`${folder}/${tree}/${file}.ts`, import.meta.url))
  let made: ReturnType<typeof pageScript> | null = null
  let served = false
  return {
    name: `${file}-in-page`,
    configResolved({ command }) {
      served = command === 'serve'
    },
    async load(id) {
      if (id !== pathOf('constants')) return null
      if (served) made = null
      made ??= pageScript(pathOf('lib'), name)
      const { script, files } = await made
      if (served) for (const source of files) this.addWatchFile(source)
      return `export const ${constant} = ${JSON.stringify(script)}`
    },
  }
}

export const pixelStartInPage = (): Plugin =>
  scriptInPage('pixelStart', 'PIXEL_START', '../ui', 'pixel-start')

export const openingInPage = (): Plugin =>
  scriptInPage('dashboardOpening', 'DASHBOARD_OPENING_START', '.', 'dashboard-opening-start')

const iconFile = /@phosphor-icons\/react\/dist\/defs\/\w+\.es\.js$/

const unusedIconWeight = / {2}\[\n {4}"(?:duotone|light|thin)",\n[\s\S]*?\n {2}\],?\n/g

const askedForUnusedWeight =
  /(?:\bweight\s*(?:=\s*\{[^}]*|[=:][^,;\n}]*)|\bIconWeight\s*=\s*)['"](?:duotone|light|thin)['"]/

const unusedIconWeights = 3

export const usedIconWeightsOnly = (): Plugin => ({
  name: 'used-icon-weights-only',
  apply: 'build',
  enforce: 'pre',
  transform(code, id) {
    if (!iconFile.test(id)) {
      if (!installedFile.test(id) && askedForUnusedWeight.test(code)) {
        this.error(`${id} asks for an icon weight the build leaves out: use regular, bold or fill`)
      }
      return null
    }
    const found = code.match(unusedIconWeight)?.length ?? 0
    if (found !== unusedIconWeights) {
      this.error(`${id} does not hold its weights as used-icon-weights-only expects them`)
    }
    return { code: code.replace(unusedIconWeight, ''), map: null }
  },
})

const logoPackage = 'simple-icons'

export const logosByFile = (): Plugin => ({
  name: 'logos-by-file',
  apply: 'build',
  enforce: 'pre',
  async resolveId(source, importer) {
    if (source !== logoPackage || !importer) return null
    const found = await this.resolve(source, importer, { skipSelf: true })
    return found && { ...found, id: `${found.id}?for=${basename(importer, '.ts')}` }
  },
})

const reactFile = /\/node_modules\/(?:react|react-dom|scheduler|react-router)\//

const packageIndex =
  /\/paraglide\/messages(?:\/_index)?\.js$|\/node_modules\/(?!react(?:-dom|-router)?\/|scheduler\/).*\/(?:index|react)(?:\.es|\.browser)?\.m?js$/

const sharedPackageFile = /\/packages\/(?:ui|client)\//

const partOf = (id: string, page: string): string => {
  if (reactFile.test(id)) return 'react'
  if (installedFile.test(id)) return `${page}-vendor`
  return sharedPackageFile.test(id) ? `${page}-ui` : page
}

export const sharedByPages = (pages: Array<[page: string, starts: RegExp]>): Plugin => {
  const names = [
    'react',
    ...pages.flatMap(([page]) => [`${page}-vendor`, `${page}-ui`]),
    ...pages.map(([page]) => page),
  ]
  const starts = new Map<string, Set<string>>(pages.map(([page]) => [page, new Set()]))
  const placed = new Map<string, string>()
  return {
    name: 'shared-by-pages',
    apply: 'build',
    applyToEnvironment: (environment) => environment.name === 'client',
    config: () => ({
      environments: {
        client: {
          build: {
            rolldownOptions: {
              output: {
                codeSplitting: {
                  groups: names.map((name, place) => ({
                    priority: names.length - place,
                    name: (id: string): string | null => (placed.get(id) === name ? name : null),
                  })),
                },
              },
            },
          },
        },
      },
    }),
    buildStart() {
      placed.clear()
      for (const held of starts.values()) held.clear()
    },
    moduleParsed({ id }) {
      for (const [page, file] of pages) if (file.test(id)) starts.get(page)?.add(id)
    },
    buildEnd() {
      for (const [page, held] of starts) {
        const seen = new Set(held)
        for (const id of seen) {
          if (packageIndex.test(id)) continue
          const file = this.getModuleInfo(id)
          if (!file?.isEntry && !placed.has(id)) placed.set(id, partOf(id, page))
          for (const next of file?.importedIds ?? []) seen.add(next)
        }
      }
    },
  }
}
