import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { render } from '@react-email/render'
import { createElement, type ComponentType } from 'react'
import { DASHBOARD_DESIGN_PRELOADS, DASHBOARD_DESIGN_REACT_MARKS } from '#api/constants/dashboard-design'
import { DASHBOARD_STARTER_STYLE_ORDER } from '#api/constants/dashboard-starter-kit'
import { DASHBOARD_STARTER_SAMPLE_LINK } from '#api/constants/dashboard-starter-samples'
import {
  DASHBOARD_STARTER_SOURCE_HTML_HIDDEN_NAMES,
  DASHBOARD_STARTER_SOURCE_REACT_PACKAGE,
} from '#api/constants/dashboard-starter-source'
import { DASHBOARD_STARTER_SPECS } from '#api/constants/dashboard-starter-specs'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { siteTemplateCodes } from '#api/lib/dashboard/site-templates'
import { slotsIn } from '#api/lib/dashboard/slots'
import { starterDesign } from '#api/lib/dashboard/starter-build'

type Email = ComponentType<Record<string, string>> & { PreviewProps: Record<string, string> }
type Drawn = {
  name: string
  file: string
  code: { html: string; react: string; text: string }
  sent: { html: string; text: string }
  variables: string[]
}

const here = dirname(fileURLToPath(import.meta.url))
const compiler = resolve(here, '../../../node_modules/@typescript/native/bin/tsc')
const installed = resolve(here, '../node_modules')
const folder = mkdtempSync(join(tmpdir(), 'starter-source-'))
const emails: Drawn[] = []

const SETTINGS = {
  compilerOptions: {
    strict: true,
    jsx: 'react-jsx',
    module: 'esnext',
    moduleResolution: 'bundler',
    target: 'es2022',
    lib: ['es2022', 'dom'],
    noEmit: true,
    noUnusedLocals: true,
    noUnusedParameters: true,
    noUncheckedIndexedAccess: true,
    verbatimModuleSyntax: true,
    skipLibCheck: true,
    types: [],
  },
  include: ['emails'],
}

const withNames = (html: string): string =>
  html
    .replaceAll('&#x27;', "'")
    .replace(/[\u00a0\u200b-\u200f\u2060\ufeff]/g, (mark) => DASHBOARD_STARTER_SOURCE_HTML_HIDDEN_NAMES[mark] ?? mark)
const onOneLine = (html: string): string => html.replace(/\n */g, '')
const withoutMarks = (html: string): string =>
  onOneLine(html.replace(DASHBOARD_DESIGN_REACT_MARKS, '').replace(DASHBOARD_DESIGN_PRELOADS, ''))

const differing = (name: string, made: string, sent: string) => {
  if (made === sent) return []
  const at = [...made].findIndex((mark, index) => mark !== sent[index])
  return [{ name, made: made.slice(Math.max(0, at - 60), at + 120), sent: sent.slice(Math.max(0, at - 60), at + 120) }]
}

const emailIn = async (file: string): Promise<Email> =>
  ((await import(pathToFileURL(file).href)) as { default: Email }).default

beforeAll(async () => {
  const parts = readdirSync(join(installed, '@react-email'))
  const modules = join(folder, 'node_modules')
  const single = join(modules, DASHBOARD_STARTER_SOURCE_REACT_PACKAGE)
  const everyPart = parts.map((part) => `export * from '@react-email/${part}'\n`).join('')
  for (const place of [join(folder, 'emails'), join(modules, '@types'), single]) mkdirSync(place, { recursive: true })
  for (const name of ['react', '@types/react', '@react-email']) symlinkSync(join(installed, name), join(modules, name))
  writeFileSync(join(single, 'package.json'), JSON.stringify({ name: DASHBOARD_STARTER_SOURCE_REACT_PACKAGE, type: 'module', main: 'index.js', types: 'index.d.ts' }))
  writeFileSync(join(single, 'index.js'), everyPart)
  writeFileSync(join(single, 'index.d.ts'), everyPart)
  writeFileSync(join(folder, 'package.json'), JSON.stringify({ type: 'module' }))
  writeFileSync(join(folder, 'tsconfig.json'), JSON.stringify(SETTINGS))

  for (const { id, style, source } of await siteTemplateCodes()) {
    const spec = DASHBOARD_STARTER_SPECS.find(({ slug }) => slug === id)!
    const file = join(folder, 'emails', `${id}--${style}.tsx`)
    writeFileSync(file, `${source.react}\n`)
    emails.push({
      name: `${id} in ${style}`,
      file,
      code: source,
      sent: await compileDesign(starterDesign(spec, style)),
      variables: spec.variables.map((variable) => variable.name),
    })
  }
}, 120_000)

afterAll(() => rmSync(folder, { recursive: true, force: true }))

describe('the code of a template', () => {
  test('there is one of each look of each starter', () => {
    expect(emails).toHaveLength(DASHBOARD_STARTER_SPECS.length * DASHBOARD_STARTER_STYLE_ORDER.length)
  })

  test('every React Email component passes the type checker', () => {
    const run = Bun.spawnSync([compiler, '-p', join(folder, 'tsconfig.json')])
    expect(run.stdout.toString().split('\n').slice(0, 10).join('\n')).toBe('')
    expect(run.exitCode).toBe(0)
  }, 60_000)

  test('every React Email component renders the email the product sends, tag for tag', async () => {
    const complaints: string[] = []
    const said = console.error
    console.error = (...words: unknown[]) => void complaints.push(words.map(String).join(' '))
    const wrong: ReturnType<typeof differing> = []
    try {
      for (const { name, file, sent, variables } of emails) {
        const slots = Object.fromEntries(variables.map((variable) => [variable, `{{${variable}}}`]))
        const made = await render(createElement(await emailIn(file), slots))
        wrong.push(...differing(name, withoutMarks(made), onOneLine(sent.html)))
      }
    } finally {
      console.error = said
    }
    expect(wrong).toEqual([])
    expect(complaints).toEqual([])
  }, 120_000)

  test('every React Email component shows itself with its sample values', async () => {
    const empty: string[] = []
    for (const { name, file, sent } of emails) {
      const email = await emailIn(file)
      const blank = Object.entries(email.PreviewProps).filter(([, value]) => value.trim() === '')
      const made = await render(createElement(email, email.PreviewProps))
      const needed = slotsIn(sent.html).filter((slot) => !(slot in email.PreviewProps))
      if (blank.length > 0 || needed.length > 0 || slotsIn(made).length > 0 || made.includes('undefined')) empty.push(name)
    }
    expect(empty).toEqual([])
  }, 120_000)

  test('the HTML to copy is the HTML of a send, with line breaks and its variables in place', () => {
    const wrong = emails.flatMap(({ name, code, sent }) => differing(name, onOneLine(code.html), onOneLine(withNames(sent.html))))
    expect(wrong).toEqual([])
    const filled = emails.filter(({ code, sent }) => slotsIn(code.html).join() !== slotsIn(sent.html).join())
    expect(filled.map(({ name }) => name)).toEqual([])
    expect(emails.filter(({ code, sent }) => code.text !== sent.text).map(({ name }) => name)).toEqual([])
  })

  test('a copy points at no picture, font, style or page of ours or of anybody else', () => {
    const addressed = emails.flatMap(({ name, code }) => {
      const inHtml = [...code.html.matchAll(/\b(?:src|href|background|srcset)="([^"]*)"|url\(([^)]*)\)|@import[^;]*/g)]
        .map((match) => match[1] ?? match[2] ?? match[0])
        .filter((address) => !/^\{\{\w+\}\}$/.test(address))
      const inReact = [...code.react.matchAll(/(?:https?:)?\/\/[^\s'"`)]+/g)]
        .map((match) => match[0])
        .filter((address) => !address.startsWith(DASHBOARD_STARTER_SAMPLE_LINK) && !address.startsWith('http://www.w3.org/'))
      return [...inHtml, ...inReact].map((address) => `${name}: ${address}`)
    })
    expect(addressed).toEqual([])
  })
})
