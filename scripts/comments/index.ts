import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { relative, resolve } from 'node:path'

import { applyEdits, lineNumberAt } from '@/comments/remove'
import type { FileScan, HookInput, Language } from '@/comments/types'
import { languageOf, scanSource } from '@/comments/scan'
import { hasTypeScriptApi } from '@/comments/script'
import {
  COMMENT_GIT_ARGUMENTS,
  HOOK_TOOLS,
  LANGUAGES,
  RUBY_SCANNER_MISSING,
} from '@/comments/constants'
import { primePhp } from '@/comments/php'
import { primePython } from '@/comments/python'
import { primeRuby, rubyScannerMissing } from '@/comments/ruby'

function git(args: string[], cwd: string) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
}

function repositoryRoot(from: string) {
  return realpathSync.native(git(COMMENT_GIT_ARGUMENTS.TOPLEVEL, from).trim())
}

function repositoryPath(root: string, path: string) {
  const absolute = resolve(process.cwd(), path)
  return relative(root, existsSync(absolute) ? realpathSync.native(absolute) : absolute)
}

function scanFile(path: string, readSource: (path: string) => string): FileScan {
  const source = readSource(path)
  return { path, source, edits: scanSource(path, source) }
}

function describe({ path, source, edits }: FileScan) {
  return (edits ?? []).map((edit) => {
    const snippet = source.slice(edit.start, edit.end).split('\n')[0].trim().slice(0, 100)
    return `${path}:${lineNumberAt(source, edit.start)}  ${snippet}`
  })
}

function report(scans: FileScan[], verb: string) {
  const unparsed = scans.filter((scan) => scan.edits === null)
  const found = scans.filter((scan) => (scan.edits?.length ?? 0) > 0)
  for (const scan of found) console.log(describe(scan).join('\n'))
  for (const scan of unparsed) console.log(`${scan.path}  could not be parsed, skipped`)
  const total = found.reduce((sum, scan) => sum + (scan.edits?.length ?? 0), 0)
  console.log(`\n${total} comment(s) ${verb} in ${found.length} file(s)`)
  return found
}

function primeBatchedScanners(paths: string[], readSource: (path: string) => string) {
  const sourcesIn = (language: Language) =>
    paths.filter((path) => languageOf(path) === language).map(readSource)
  primePython(sourcesIn(LANGUAGES.PYTHON))
  primeRuby(sourcesIn(LANGUAGES.RUBY))
  primePhp(sourcesIn(LANGUAGES.PHP))
  if (rubyScannerMissing()) console.error(RUBY_SCANNER_MISSING)
}

function runOnFiles(root: string, paths: string[], isCheck: boolean) {
  const readable = paths.filter((path) => languageOf(path) !== null && existsSync(resolve(root, path)))
  primeBatchedScanners(readable, (path) => readFileSync(resolve(root, path), 'utf8'))
  const scans = readable.map((path) =>
    scanFile(path, (file) => readFileSync(resolve(root, file), 'utf8')),
  )
  const found = report(scans, isCheck ? 'found' : 'stripped')
  if (isCheck) return found.length > 0 ? 1 : 0
  for (const { path, source, edits } of found) {
    writeFileSync(resolve(root, path), applyEdits(source, edits ?? []))
  }
  return 0
}

function runStaged(root: string) {
  const paths = git(COMMENT_GIT_ARGUMENTS.STAGED, root)
    .split('\0')
    .filter((path) => path && languageOf(path) !== null)
  const staged = new Map(paths.map((path) => [path, git(['show', `:${path}`], root)]))
  const readStaged = (path: string) => staged.get(path) ?? ''
  primeBatchedScanners(paths, readStaged)
  const scans = paths.map((path) => scanFile(path, readStaged))
  const found = scans.filter((scan) => (scan.edits?.length ?? 0) > 0)
  if (found.length === 0) return 0
  report(scans, 'staged')
  const files = found.map((scan) => `'${scan.path}'`).join(' ')
  console.log('\nThis repository has no comments (AGENTS.md rule 3). Strip them and restage:')
  console.log(`  bun scripts/comments/index.ts ${files} && git add ${files}`)
  return 1
}

function runHook(root: string) {
  const input = JSON.parse(readFileSync(0, 'utf8')) as HookInput
  const filePath = input.tool_input?.file_path
  if (!filePath || !HOOK_TOOLS.includes(input.tool_name ?? '')) return 0
  const path = repositoryPath(root, filePath)
  if (path.startsWith('..') || languageOf(path) === null) return 0
  const scan = scanFile(path, (file) => readFileSync(resolve(root, file), 'utf8'))
  if (!scan.edits || scan.edits.length === 0) return 0
  writeFileSync(resolve(root, path), applyEdits(scan.source, scan.edits))
  const lines = scan.edits.map((edit) => lineNumberAt(scan.source, edit.start)).join(', ')
  console.error(
    `Removed ${scan.edits.length} comment(s) from ${path} (line ${lines}). This repository allows ` +
      'no comments (AGENTS.md rule 3): say it with names instead. The file on disk changed, so ' +
      're-read it before editing it again.',
  )
  return 2
}

const flags = new Set(process.argv.slice(2).filter((arg) => arg.startsWith('--')))
const paths = process.argv.slice(2).filter((arg) => !arg.startsWith('--'))
const root = repositoryRoot(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())

if (!hasTypeScriptApi) {
  console.error(
    'scripts/comments needs the TypeScript 5 compiler API. Run bun install at the repository root.',
  )
  process.exit(flags.has('--hook') ? 0 : 1)
}

if (flags.has('--hook')) process.exit(runHook(root))
if (flags.has('--staged')) process.exit(runStaged(root))

const targets = flags.has('--all')
  ? git(COMMENT_GIT_ARGUMENTS.TRACKED, root).split('\0').filter(Boolean)
  : paths.map((path) => repositoryPath(root, path))

process.exit(runOnFiles(root, targets, flags.has('--check')))
