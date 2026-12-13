import { describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_JAVA_PACKAGE, PRODUCT_SLUG } from '#api/constants/product-config'
import {
  SDK_JAVA_BODY,
  SDK_JAVA_CLIENT,
  SDK_JAVA_FLOOR,
  SDK_JAVA_ROOT,
  SDK_JAVA_WEBHOOK,
} from '#api/constants/sdk-java'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkPlanMethod, SdkPlanSnippet, SdkRunSummary } from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_JAVA_ROOT)
const MISSING = `The Java SDK runs end to end on a JDK ${SDK_JAVA_FLOOR} or newer, and none was found. Install one and set JAVA_HOME to it, or put java and javac on the PATH, then run bun run sdk:java in apps/api again.`
const INDENT = '    '
const EXAMPLES_PACKAGE = `${PRODUCT_JAVA_PACKAGE}.e2e`
const WEBHOOK_TAIL = [
  'String body = System.getenv("DELIVERY_BODY");',
  `Map<String, String> headers = Map.of(${SDK_JAVA_WEBHOOK}.SIGNATURE_HEADER, System.getenv("DELIVERY_SIGNATURE"));`,
  'System.out.println(handle(body, headers));',
  'System.out.println(handle(body + " ", headers));',
].join('\n')

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  LANG: process.env.LANG ?? '',
  TMPDIR: process.env.TMPDIR ?? '',
  ...(process.env.JAVA_HOME ? { JAVA_HOME: process.env.JAVA_HOME } : {}),
  ...extra,
})

const toolOf = (name: string): string | null => {
  const home = process.env.JAVA_HOME
  const held = home ? join(home, 'bin', name) : ''
  return held && existsSync(held) ? held : Bun.which(name)
}

const toolchain = (): { java: string; javac: string } => {
  const java = toolOf('java')
  const javac = toolOf('javac')
  if (!java || !javac) throw new Error(MISSING)
  const asked = Bun.spawnSync([javac, '-version'], { env: env({}) })
  const major = Number(/javac (\d+)/.exec(`${asked.stdout.toString()}${asked.stderr.toString()}`)?.[1] ?? 0)
  if (asked.exitCode !== 0 || major === 0) throw new Error(MISSING)
  if (major < Number(SDK_JAVA_FLOOR)) throw new Error(`${MISSING} This one is ${major}.`)
  return { java, javac }
}

const ran = (command: string[], cwd: string): string => {
  const done = Bun.spawnSync(command, { cwd, env: env({}) })
  const report = `${done.stdout.toString()}${done.stderr.toString()}`.trim()
  if (done.exitCode !== 0) {
    throw new Error(`${command.slice(0, 6).join(' ')} failed in ${cwd}:\n${report.slice(-6000)}`)
  }
  return report
}

const sourcesUnder = (folder: string): string[] =>
  readdirSync(folder).flatMap((name) => {
    const path = join(folder, name)
    if (statSync(path).isDirectory()) return sourcesUnder(path)
    return name.endsWith('.java') ? [path] : []
  })

const compiled = (javac: string, sources: string[], out: string, classpath: string[]): void => {
  mkdirSync(out, { recursive: true })
  ran(
    [
      javac,
      '--release',
      SDK_JAVA_FLOOR,
      '-Xlint:all',
      '-Werror',
      '-encoding',
      'UTF-8',
      ...(classpath.length > 0 ? ['-cp', classpath.join(':')] : []),
      '-d',
      out,
      ...sources,
    ],
    ROOT,
  )
}

const indented = (text: string, depth: number): string[] =>
  text.split('\n').map((line) => (line ? `${INDENT.repeat(depth)}${line}` : ''))

const examplesFile = (methods: SdkPlanMethod[]): string =>
  [
    `package ${EXAMPLES_PACKAGE};`,
    '',
    'import java.util.LinkedHashMap;',
    'import java.util.List;',
    'import java.util.Map;',
    'import java.util.function.Function;',
    `import ${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_BODY};`,
    `import ${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_CLIENT};`,
    '',
    'public final class Examples {',
    `${INDENT}public static final Map<String, Function<${SDK_JAVA_CLIENT}, Object>> ALL = new LinkedHashMap<>();`,
    `${INDENT}public static final List<Class<?>> USED = List.of(${SDK_JAVA_BODY}.class, List.class);`,
    '',
    `${INDENT}static {`,
    ...methods.flatMap((method) => {
      if (method.example === null) return []
      const [first = '', ...rest] = method.example.split('\n')
      const lines = [`ALL.put(${JSON.stringify(method.name)}, ${PRODUCT_SLUG} -> ${first}`, ...rest]
      return indented(`${lines.join('\n')});`, 2)
    }),
    `${INDENT}}`,
    '',
    `${INDENT}private Examples() {`,
    `${INDENT}}`,
    '}',
    '',
  ].join('\n')

const classOf = (snippet: SdkPlanSnippet): string =>
  `${snippet.name.charAt(0).toUpperCase()}${snippet.name.slice(1)}`

const snippetFile = (snippet: SdkPlanSnippet): string => {
  const lines = snippet.code.trim().split('\n')
  const imports = lines.filter((line) => line.startsWith('import '))
  const body = lines
    .filter((line) => !line.startsWith('import '))
    .join('\n')
    .trim()
  const member = body.startsWith('static ')
  return [
    ...imports,
    '',
    `public final class ${classOf(snippet)} {`,
    ...(member ? [...indented(body, 1), ''] : []),
    `${INDENT}public static void main(String[] args) throws Exception {`,
    ...(member ? [] : indented(body, 2)),
    ...(snippet.tail ? indented(snippet.tail, 2) : []),
    `${INDENT}}`,
    '',
    `${INDENT}private ${classOf(snippet)}() {`,
    `${INDENT}}`,
    '}',
    '',
  ].join('\n')
}

describe('the Java SDK, end to end', () => {
  test('it compiles with every warning on, and its own unit tests pass', () => {
    const { java, javac } = toolchain()
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-java-unit-`))
    try {
      const classes = join(folder, 'classes')
      const tests = join(folder, 'tests')
      compiled(javac, sourcesUnder(join(ROOT, 'src/main/java')), classes, [])
      compiled(javac, sourcesUnder(join(ROOT, 'src/test/java')), tests, [classes])
      const done = Bun.spawnSync(
        [java, '-cp', `${classes}:${tests}`, `${PRODUCT_JAVA_PACKAGE}.AllTests`, ROOT],
        { cwd: ROOT, env: env({}) },
      )
      const report = done.stdout.toString()
      const [ran = 0, , failed = -1] = (
        /(\d+) runs, (\d+) assertions, (\d+) failures/.exec(report)?.slice(1) ?? []
      ).map(Number)
      console.log(`java unit tests: ${ran} ran`)
      expect({ exit: done.exitCode, failed, warnings: done.stderr.toString(), report: failed === 0 ? '' : report }).toEqual({
        exit: 0,
        failed: 0,
        warnings: '',
        report: '',
      })
      expect(ran).toBeGreaterThan(20)
    } finally {
      rmSync(folder, { recursive: true, force: true })
    }
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example and snippet runs', async () => {
    const { java, javac } = toolchain()
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, (example) => example.java, [
      {
        name: 'javaSetup',
        code: reference.index.snippets.javaSetup,
        tail: `System.out.println(${PRODUCT_SLUG}.account().get().get("kind"));`,
        lines: ['key'],
      },
      {
        name: 'javaOptions',
        code: reference.index.snippets.javaOptions,
        tail: `System.out.println(${PRODUCT_SLUG}.baseUrl() + " " + ${PRODUCT_SLUG}.timeout().toSeconds());`,
        lines: ['http://localhost:2222 10'],
      },
      { name: 'javaFirstEmail', code: reference.index.snippets.javaFirstEmail, tail: '', lines: ['em_10 queued'] },
      {
        name: 'javaCalls',
        code: reference.index.snippets.javaCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'javaErrors',
        code: reference.index.snippets.javaErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'javaWebhook',
        code: reference.index.snippets.javaWebhook,
        tail: WEBHOOK_TAIL,
        lines: ['200 ok', '400 The signature does not match: the secret is wrong or the body was changed\\.'],
      },
    ])
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-java-e2e-`))
    const server = sdkWorldServer()
    try {
      const classes = join(folder, 'classes')
      const work = join(folder, 'work')
      const sources = join(folder, 'sources')
      mkdirSync(sources, { recursive: true })
      compiled(javac, sourcesUnder(join(ROOT, 'src/main/java')), classes, [])
      writeFileSync(join(sources, 'Examples.java'), examplesFile(plan.methods))
      for (const snippet of plan.snippets) {
        writeFileSync(join(sources, `${classOf(snippet)}.java`), snippetFile(snippet))
      }
      compiled(javac, sourcesUnder(sources), work, [classes])
      compiled(
        javac,
        sourcesUnder(join(ROOT, 'src/test/java')).filter((file) => file.endsWith('E2e.java')),
        work,
        [classes],
      )
      const program = {
        ...plan,
        snippets: plan.snippets.map((snippet) => ({ ...snippet, main: classOf(snippet) })),
      }
      const run = Bun.spawn(
        [java, '-cp', `${classes}:${work}`, `${PRODUCT_JAVA_PACKAGE}.E2e`, `${classes}:${work}`],
        {
          env: env({ SDK_E2E_URL: server.url }),
          stdin: new TextEncoder().encode(JSON.stringify(program)),
          stdout: 'pipe',
          stderr: 'pipe',
        },
      )
      const [out, err, exit] = await Promise.all([
        new Response(run.stdout).text(),
        new Response(run.stderr).text(),
        run.exited,
      ])
      const last = out.trim().split('\n').at(-1) ?? ''
      if (!last.startsWith('{')) {
        throw new Error(`the Java program printed no summary: ${out.slice(-1000)} ${err.slice(-2000)}`)
      }
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `java end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
      )
      expect(summary.failures).toEqual([])
      expect({ exit, methods: summary.methods, examples: summary.examples }).toEqual({
        exit: 0,
        methods: sdkModel().methods.length,
        examples: plan.methods.filter((method) => method.example !== null).length,
      })
      expect(summary.methods).toBeGreaterThan(100)
      expect({ snippets: summary.snippets, webhooks: summary.webhooks }).toEqual({
        snippets: plan.snippets.length,
        webhooks: 2,
      })
    } finally {
      server.stop()
      rmSync(folder, { recursive: true, force: true })
    }
  })
})
