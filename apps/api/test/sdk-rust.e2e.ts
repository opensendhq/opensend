import { describe, expect, test } from 'bun:test'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { PRODUCT_CRATE, PRODUCT_SLUG } from '#api/constants/product-config'
import {
  SDK_RUST_EDITION,
  SDK_RUST_FLOOR,
  SDK_RUST_ID_PARAM,
  SDK_RUST_INPUT_OPTIONAL_PARAM,
  SDK_RUST_INPUT_PARAM,
  SDK_RUST_MANIFEST,
  SDK_RUST_RESULT,
  SDK_RUST_ROOT,
  SDK_RUST_WEBHOOK,
} from '#api/constants/sdk-rust'
import { sdkModel } from '#api/lib/sdk-languages/model'
import { rustCallName, rustSignaturesOf } from '#api/lib/sdk-languages/rust'
import { builtDocsReference } from '#api/testing/docs-reference'
import { sdkPlanOf, sdkWorldServer } from '#api/testing/sdk-world'
import type {
  SdkMethodModel,
  SdkPlanMethod,
  SdkPlanSnippet,
  SdkRunSummary,
} from '#api/types/interfaces/sdk-languages'

const ROOT = join(resolve(dirname(fileURLToPath(import.meta.url)), '../../..'), SDK_RUST_ROOT)
const MISSING = `The Rust SDK runs end to end on Rust ${SDK_RUST_FLOOR} or newer, and no cargo was found. Install Rust and put cargo on the PATH, then run bun run sdk:rust in apps/api again.`
const INDENT = '    '
const E2E = `${PRODUCT_CRATE}-e2e`
const TARGET = join(ROOT, 'target', 'e2e')
const PASSED_ON = [
  'CARGO_HOME',
  'CARGO_BUILD_JOBS',
  'RUSTUP_HOME',
  'RUSTUP_TOOLCHAIN',
  'TMPDIR',
  'LANG',
  'CC',
  'SDKROOT',
]
const WEBHOOK_TAIL = [
  'let body = std::env::var("DELIVERY_BODY").unwrap_or_default();',
  'let signature = std::env::var("DELIVERY_SIGNATURE").unwrap_or_default();',
  `let headers = HashMap::from([(${SDK_RUST_WEBHOOK}::SIGNATURE_HEADER.to_string(), signature)]);`,
  'println!("{}", handle(body.as_bytes(), &headers));',
  'println!("{}", handle(format!("{body} ").as_bytes(), &headers));',
].join('\n')

const env = (extra: Record<string, string>): Record<string, string> => ({
  PATH: process.env.PATH ?? '',
  HOME: process.env.HOME ?? '',
  ...Object.fromEntries(PASSED_ON.flatMap((name) => (process.env[name] ? [[name, process.env[name] ?? '']] : []))),
  RUSTFLAGS: '-D warnings',
  CARGO_TERM_COLOR: 'never',
  ...extra,
})

const toolchain = (): string => {
  const cargo = Bun.which('cargo')
  if (!cargo) throw new Error(MISSING)
  const asked = Bun.spawnSync([cargo, '--version'], { env: env({}) })
  const [major = 0, minor = 0] = (/^cargo (\d+)\.(\d+)\./.exec(asked.stdout.toString())?.slice(1) ?? []).map(Number)
  const [floorMajor = 0, floorMinor = 0] = SDK_RUST_FLOOR.split('.').map(Number)
  if (asked.exitCode !== 0 || major === 0) throw new Error(MISSING)
  if (major < floorMajor || (major === floorMajor && minor < floorMinor)) {
    throw new Error(`${MISSING} This one is ${major}.${minor}.`)
  }
  return cargo
}

const ran = (command: string[], cwd: string): string => {
  const done = Bun.spawnSync(command, { cwd, env: env({ CARGO_TARGET_DIR: TARGET }) })
  const report = `${done.stdout.toString()}${done.stderr.toString()}`.trim()
  if (done.exitCode !== 0) {
    throw new Error(`${command.slice(1, 4).join(' ')} failed in ${cwd}:\n${report.slice(-6000)}`)
  }
  return report
}

const indented = (text: string, depth: number): string[] =>
  text.split('\n').map((line) => (line ? `${INDENT.repeat(depth)}${line}` : ''))

const snake = (name: string): string => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)

const projectFile = (): string =>
  [
    '[package]',
    `name = "${E2E}"`,
    'version = "0.0.0"',
    `edition = "${SDK_RUST_EDITION}"`,
    'publish = false',
    '',
    '[dependencies]',
    `${PRODUCT_CRATE} = { path = ${JSON.stringify(ROOT)} }`,
    'regex = "1"',
    'serde_json = "1"',
    'ureq = { version = "3", default-features = false }',
    '',
  ].join('\n')

const argOf = (param: string): string => {
  if (param === SDK_RUST_ID_PARAM) return 'id'
  if (param === SDK_RUST_INPUT_PARAM) return 'input'
  if (param === SDK_RUST_INPUT_OPTIONAL_PARAM) return 'given.then_some(input)'
  throw new Error(`the Rust program does not know how to fill ${param}`)
}

const callLine = (method: SdkMethodModel): string => {
  const [plain] = rustSignaturesOf(method)
  const args = (plain?.params ?? []).map(argOf).join(', ')
  return `${INDENT.repeat(2)}${JSON.stringify(method.name)} => ${PRODUCT_SLUG}.${rustCallName(method)}(${args}),`
}

const callsFile = (): string =>
  [
    `use ${PRODUCT_CRATE}::{Client, Error, Value};`,
    '',
    'pub fn call(',
    `${INDENT}${PRODUCT_SLUG}: &Client,`,
    `${INDENT}name: &str,`,
    `${INDENT}id: &str,`,
    `${INDENT}input: Value,`,
    `${INDENT}given: bool,`,
    ') -> Option<Result<Value, Error>> {',
    `${INDENT}let answer = match name {`,
    ...sdkModel().methods.map(callLine),
    `${INDENT.repeat(2)}_ => return None,`,
    `${INDENT}};`,
    `${INDENT}Some(answer)`,
    '}',
    '',
  ].join('\n')

const exampleLines = (method: SdkPlanMethod): string[] => {
  if (method.example === null) return []
  return [
    `${INDENT.repeat(2)}${JSON.stringify(method.name)} => (|| -> Result<Value, Error> {`,
    ...indented(method.example, 3),
    `${INDENT.repeat(3)}Ok(${SDK_RUST_RESULT})`,
    `${INDENT.repeat(2)}})(),`,
  ]
}

const examplesFile = (methods: SdkPlanMethod[]): string =>
  [
    '#[allow(unused_imports)]',
    `use ${PRODUCT_CRATE}::{json, Client, Error, Value};`,
    '',
    `pub fn run(${PRODUCT_SLUG}: &Client, name: &str) -> Option<Result<Value, Error>> {`,
    `${INDENT}let answer = match name {`,
    ...methods.flatMap(exampleLines),
    `${INDENT.repeat(2)}_ => return None,`,
    `${INDENT}};`,
    `${INDENT}Some(answer)`,
    '}',
    '',
  ].join('\n')

const snippetFile = (snippet: SdkPlanSnippet): string => {
  const lines = snippet.code.trim().split('\n')
  const body = lines
    .filter((line) => !line.startsWith('use '))
    .join('\n')
    .trim()
  return [
    ...lines.filter((line) => line.startsWith('use ')),
    '',
    'fn main() -> Result<(), Box<dyn std::error::Error>> {',
    ...indented(body, 1),
    ...(snippet.tail ? indented(snippet.tail, 1) : []),
    `${INDENT}Ok(())`,
    '}',
    '',
  ].join('\n')
}

describe('the Rust SDK, end to end', () => {
  test('it builds with every warning as an error, and its own tests and the examples of its README pass', () => {
    const cargo = toolchain()
    const report = ran([cargo, 'test', '--locked', '--manifest-path', join(ROOT, SDK_RUST_MANIFEST)], ROOT)
    const results = [...report.matchAll(/test result: (\w+)\. (\d+) passed; (\d+) failed/g)]
    const [unit = 0, documented = 0] = results.map((result) => Number(result[2]))
    console.log(`rust unit tests: ${unit} ran, and ${documented} examples of the README compiled`)
    expect(results.map((result) => [result[1], Number(result[3])])).toEqual([
      ['ok', 0],
      ['ok', 0],
    ])
    expect(unit).toBeGreaterThan(20)
    expect(documented).toBeGreaterThan(2)
  })

  test('every method gives the answer the TypeScript SDK gets, and every printed example and snippet runs', async () => {
    const cargo = toolchain()
    const reference = await builtDocsReference()
    const plan = await sdkPlanOf(reference, (example) => example.rust, [
      {
        name: 'rustSetup',
        code: reference.index.snippets.rustSetup,
        tail: `println!("{}", ${PRODUCT_SLUG}.account().get()?["kind"]);`,
        lines: ['"key"'],
      },
      {
        name: 'rustOptions',
        code: reference.index.snippets.rustOptions,
        tail: `println!("{} {}", ${PRODUCT_SLUG}.base_url(), ${PRODUCT_SLUG}.timeout().as_secs());`,
        lines: ['http://localhost:2222 10'],
      },
      { name: 'rustFirstEmail', code: reference.index.snippets.rustFirstEmail, tail: '', lines: ['"em_10" "queued"'] },
      {
        name: 'rustCalls',
        code: reference.index.snippets.rustCalls,
        tail: '',
        lines: ['1 "opened" "2026-12-05T09:00:00\\.000Z" "em_10"'],
      },
      {
        name: 'rustErrors',
        code: reference.index.snippets.rustErrors,
        tail: '',
        lines: ['This workspace already has that domain\\. 409 req_\\S+'],
      },
      {
        name: 'rustWebhook',
        code: reference.index.snippets.rustWebhook,
        tail: WEBHOOK_TAIL,
        lines: ['200 ok', '400 The signature does not match: the secret is wrong or the body was changed\\.'],
      },
    ])
    const folder = mkdtempSync(join(tmpdir(), `${PRODUCT_SLUG}-rust-e2e-`))
    const server = sdkWorldServer()
    try {
      const project = join(folder, 'e2e')
      mkdirSync(join(project, 'src', 'bin'), { recursive: true })
      writeFileSync(join(project, SDK_RUST_MANIFEST), projectFile())
      cpSync(join(ROOT, 'testdata', 'e2e', 'main.rs'), join(project, 'src', 'main.rs'))
      writeFileSync(join(project, 'src', 'calls.rs'), callsFile())
      writeFileSync(join(project, 'src', 'examples.rs'), examplesFile(plan.methods))
      for (const snippet of plan.snippets) {
        writeFileSync(join(project, 'src', 'bin', `${snake(snippet.name)}.rs`), snippetFile(snippet))
      }
      ran([cargo, 'build', '--manifest-path', join(project, SDK_RUST_MANIFEST)], project)
      const run = Bun.spawn([join(TARGET, 'debug', E2E)], {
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
        throw new Error(`the Rust program printed no summary: ${out.slice(-1000)} ${err.slice(-2000)}`)
      }
      const summary = JSON.parse(last) as SdkRunSummary
      console.log(
        `rust end to end: ${summary.methods} methods called, ${summary.examples} examples run, ${summary.snippets} snippets run, ${summary.webhooks} deliveries checked`,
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
