import { describe, expect, test } from 'bun:test'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_DOTNET_NAMESPACE, PRODUCT_SLUG } from '#api/constants/product-config'
import {
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_FLOOR,
  SDK_DOTNET_FRAMEWORK,
  SDK_DOTNET_MANIFEST,
  SDK_DOTNET_ROOT,
  SDK_DOTNET_WEBHOOK,
} from '#api/constants/sdk-dotnet'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type { SdkPlanMethod, SdkPlanSnippet, SdkRunSummary } from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_DOTNET_ROOT)
const MISSING = `The .NET SDK runs end to end on the .NET SDK ${SDK_DOTNET_FLOOR} or newer, and none was found. Install it and put dotnet on the PATH, or set DOTNET_ROOT to its folder, then run bun run sdk:dotnet in apps/api again.`
const INDENT = '    '
const INDENT_TWICE = `${INDENT}${INDENT}`
const E2E = `${PRODUCT_DOTNET_NAMESPACE}.E2e`
const TESTS = `${PRODUCT_DOTNET_NAMESPACE}.Tests`
const PASSED_ON = ['DOTNET_ROOT', 'DOTNET_CLI_HOME', 'NUGET_PACKAGES', 'TMPDIR', 'LANG']
const WEBHOOK_TAIL = [
  'var body = Environment.GetEnvironmentVariable("DELIVERY_BODY") ?? string.Empty;',
  'var headers = new Dictionary<string, string>',
  '{',
  `    [${SDK_DOTNET_WEBHOOK}.SignatureHeader] = Environment.GetEnvironmentVariable("DELIVERY_SIGNATURE") ?? string.Empty,`,
  '};',
  'Console.WriteLine(Handle(body, headers));',
  'Console.WriteLine(Handle(body + " ", headers));',
].join('\n')

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  ...Object.fromEntries(PASSED_ON.flatMap((name) => (process.env[name] ? [[name, process.env[name] ?? '']] : []))),
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
  DOTNET_NOLOGO: '1',
  ...extra,
})

const toolchain = (): string => {
  const root = process.env.DOTNET_ROOT
  const held = root ? join(root, 'dotnet') : ''
  const dotnet = held && existsSync(held) ? held : Bun.which('dotnet')
  if (!dotnet) throw new Error(MISSING)
  const asked = Bun.spawnSync([dotnet, '--version'], { env: env({}) })
  const major = Number(/^(\d+)\./.exec(asked.stdout.toString().trim())?.[1] ?? 0)
  if (asked.exitCode !== 0 || major === 0) throw new Error(MISSING)
  if (major < Number(SDK_DOTNET_FLOOR)) throw new Error(`${MISSING} This one is ${major}.`)
  return dotnet
}

const ran = (command: string[], cwd: string): string => {
  const done = Bun.spawnSync(command, { cwd, env: env({}) })
  const report = `${done.stdout.toString()}${done.stderr.toString()}`.trim()
  if (done.exitCode !== 0) {
    throw new Error(`${command.slice(1, 5).join(' ')} failed in ${cwd}:\n${report.slice(-6000)}`)
  }
  return report
}

const built = (dotnet: string, project: string, artifacts: string): void => {
  ran(
    [dotnet, 'build', project, '-c', 'Release', '--nologo', '-v', 'q', '--artifacts-path', artifacts],
    dirname(project),
  )
}

const indented = (text: string, depth: number): string[] =>
  text.split('\n').map((line) => (line ? `${INDENT.repeat(depth)}${line}` : ''))

const projectFile = (): string =>
  [
    '<Project Sdk="Microsoft.NET.Sdk">',
    '  <PropertyGroup>',
    '    <OutputType>Exe</OutputType>',
    `    <TargetFramework>${SDK_DOTNET_FRAMEWORK}</TargetFramework>`,
    '    <RollForward>Major</RollForward>',
    `    <RootNamespace>${E2E}</RootNamespace>`,
    `    <AssemblyName>${E2E}</AssemblyName>`,
    '    <LangVersion>12.0</LangVersion>',
    '    <Nullable>enable</Nullable>',
    '    <ImplicitUsings>enable</ImplicitUsings>',
    '    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>',
    '  </PropertyGroup>',
    '  <ItemGroup>',
    `    <ProjectReference Include="${join(ROOT, 'src', PRODUCT_DOTNET_NAMESPACE, SDK_DOTNET_MANIFEST)}" />`,
    '  </ItemGroup>',
    '</Project>',
    '',
  ].join('\n')

const examplesFile = (methods: SdkPlanMethod[]): string =>
  [
    'using System.Text.Json.Nodes;',
    `using ${PRODUCT_DOTNET_NAMESPACE};`,
    '',
    `namespace ${E2E};`,
    '',
    'internal static class Examples',
    '{',
    `${INDENT}internal static readonly Dictionary<string, Func<${SDK_DOTNET_CLIENT}, Task<JsonObject>>> All = new()`,
    `${INDENT}{`,
    ...methods.flatMap((method) => {
      if (method.example === null) return []
      return indented(`[${JSON.stringify(method.name)}] = async ${PRODUCT_SLUG} => ${method.example},`, 2)
    }),
    `${INDENT}};`,
    '}',
    '',
  ].join('\n')

const methodOf = (snippet: SdkPlanSnippet): string =>
  `${snippet.name.charAt(0).toUpperCase()}${snippet.name.slice(1)}`

const snippetLines = (snippet: SdkPlanSnippet): string[] => {
  const body = snippet.code
    .trim()
    .split('\n')
    .filter((line) => !line.startsWith('using '))
    .join('\n')
    .trim()
  return [
    `${INDENT}private static async Task ${methodOf(snippet)}()`,
    `${INDENT}{`,
    ...indented(body, 2),
    ...(snippet.tail ? indented(snippet.tail, 2) : []),
    `${INDENT_TWICE}await Task.CompletedTask;`,
    `${INDENT}}`,
    '',
  ]
}

const snippetsFile = (snippets: SdkPlanSnippet[]): string =>
  [
    `using ${PRODUCT_DOTNET_NAMESPACE};`,
    '',
    `namespace ${E2E};`,
    '',
    'internal static class Snippets',
    '{',
    `${INDENT}internal static readonly Dictionary<string, Func<Task>> All = new()`,
    `${INDENT}{`,
    ...snippets.map((snippet) => `${INDENT_TWICE}[${JSON.stringify(snippet.name)}] = ${methodOf(snippet)},`),
    `${INDENT}};`,
    '',
    ...snippets.flatMap(snippetLines),
    '}',
    '',
  ].join('\n')

describe('the .NET SDK, end to end', () => {
  test('it builds with every warning as an error, and its own unit tests pass', () => {
    const dotnet = toolchain()
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-dotnet-unit-`))
    try {
      built(dotnet, join(ROOT, 'tests', TESTS, `${TESTS}.csproj`), folder)
      const program = join(folder, 'bin', TESTS, 'release', `${TESTS}.dll`)
      const done = Bun.spawnSync([dotnet, program, ROOT], { cwd: ROOT, env: env({}) })
      const report = done.stdout.toString()
      const [ran = 0, , failed = -1] = (
        /(\d+) runs, (\d+) assertions, (\d+) failures/.exec(report)?.slice(1) ?? []
      ).map(Number)
      console.log(`dotnet unit tests: ${ran} ran`)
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
    const dotnet = toolchain()
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, (example) => example.dotnet, [
      {
        name: 'dotnetSetup',
        code: reference.index.snippets.dotnetSetup,
        tail: `Console.WriteLine((await ${PRODUCT_SLUG}.Account.GetAsync())["kind"]);`,
        lines: ['key'],
      },
      {
        name: 'dotnetOptions',
        code: reference.index.snippets.dotnetOptions,
        tail: `Console.WriteLine($"{${PRODUCT_SLUG}.BaseUrl} {${PRODUCT_SLUG}.Timeout.TotalSeconds}");`,
        lines: ['http://localhost:2222 10'],
      },
      { name: 'dotnetFirstEmail', code: reference.index.snippets.dotnetFirstEmail, tail: '', lines: ['em_10 queued'] },
      {
        name: 'dotnetCalls',
        code: reference.index.snippets.dotnetCalls,
        tail: '',
        lines: ['1 opened 2026-12-05T09:00:00\\.000Z em_10'],
      },
      {
        name: 'dotnetErrors',
        code: reference.index.snippets.dotnetErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'dotnetWebhook',
        code: reference.index.snippets.dotnetWebhook,
        tail: WEBHOOK_TAIL,
        lines: ['200 ok', '400 The signature does not match: the secret is wrong or the body was changed\\.'],
      },
    ])
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-dotnet-e2e-`))
    const server = sdkWorldServer()
    try {
      const project = join(folder, 'e2e')
      mkdirSync(project, { recursive: true })
      writeFileSync(join(project, `${E2E}.csproj`), projectFile())
      cpSync(join(ROOT, 'tests', E2E, 'Program.cs'), join(project, 'Program.cs'))
      writeFileSync(join(project, 'Examples.cs'), examplesFile(plan.methods))
      writeFileSync(join(project, 'Snippets.cs'), snippetsFile(plan.snippets))
      const artifacts = join(folder, 'artifacts')
      built(dotnet, join(project, `${E2E}.csproj`), artifacts)
      const run = Bun.spawn([dotnet, join(artifacts, 'bin', E2E, 'release', `${E2E}.dll`)], {
        env: env({ SDK_E2E_URL: server.url }),
        stdin: new TextEncoder().encode(JSON.stringify(plan)),
        stdout: 'pipe',
        stderr: 'pipe',
      })
      const [out, err, exit] = await Promise.all([
        new Response(run.stdout).text(),
        new Response(run.stderr).text(),
        run.exited,
      ])
      const last = out.trim().split('\n').at(-1) ?? ''
      if (!last.startsWith('{')) {
        throw new Error(`the .NET program printed no summary: ${out.slice(-1000)} ${err.slice(-2000)}`)
      }
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `dotnet end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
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
