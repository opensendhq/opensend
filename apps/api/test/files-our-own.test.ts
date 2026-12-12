import { DASHBOARD_STARTER_VARIABLE_KINDS } from '#api/constants/dashboard-starter-kit'
import { DASHBOARD_STARTER_SPECS } from '#api/constants/dashboard-starter-specs'
import { DASHBOARD_SYSTEM_LETTER_SAMPLES } from '#api/constants/dashboard-system-mail'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { dashboardPorts } from '#api/lib/dashboard/ports'
import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(import.meta.dir, '../../..')
const HOME = 'https://app.opensend.test'

const ELSEWHERE = /^(?!data:)(?:[a-z][a-z0-9+.-]*:|\/\/)/i
const IMPORTS = /@import\s+(?:url\(\s*)?["']?([^"'()\s;]+)/gi
const FONT_FACES = /@font-face\s*\{[^}]*\}/gi
const SOURCES = /url\(\s*["']?([^"')\s]+)/gi
const PICTURES = /\b(?:src|background)\s*=\s*["']?([^"'\s>]+)/gi
const LINK_TAGS = /<link\b[^>]*>/gi
const LOADED_LINK = /\brel\s*=\s*["']?[^"'>]*\b(?:stylesheet|icon|preload)\b/i
const LINK_ADDRESS = /\bhref\s*=\s*["']?([^"'\s>]+)/i
const SLOT = /^\{\{\w+\}\}$/

const tracked = (...patterns: string[]): string[] =>
  Bun.spawnSync(['git', 'ls-files', '-z', '--', ...patterns], { cwd: ROOT })
    .stdout.toString()
    .split('\0')
    .filter(Boolean)

const fontSources = (text: string): string[] =>
  [...text.matchAll(FONT_FACES)].flatMap((face) =>
    [...face[0].matchAll(SOURCES)].map((match) => match[1] ?? ''),
  )

const loaded = (text: string): string[] => [
  ...new Set([
    ...[...text.matchAll(IMPORTS)].map((match) => match[1] ?? ''),
    ...[...text.matchAll(SOURCES)].map((match) => match[1] ?? ''),
    ...[...text.matchAll(PICTURES)].map((match) => match[1] ?? ''),
    ...[...text.matchAll(LINK_TAGS)]
      .filter((tag) => LOADED_LINK.test(tag[0]))
      .map((tag) => LINK_ADDRESS.exec(tag[0])?.[1] ?? ''),
  ]),
]

const loadedElsewhere = (text: string): string[] =>
  loaded(text).filter((address) => ELSEWHERE.test(address))

const offenders = (files: string[]): string[] =>
  files.flatMap((file) =>
    loadedElsewhere(readFileSync(join(ROOT, file), 'utf8')).map((address) => `${file}: ${address}`),
  )

const sourcesIn = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(sourcesIn)
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, inner]) =>
    key === 'src' && typeof inner === 'string' ? [inner] : sourcesIn(inner),
  )
}

describe('every font, picture and file the product shows is ours', () => {
  test('a style sheet loads its fonts and pictures from a package or a file beside it, never from an address', () => {
    const sheets = tracked('*.css')
    expect(sheets.length).toBeGreaterThan(0)
    expect(offenders(sheets)).toEqual([])
  })

  test('a page in the tree loads its fonts and pictures from its own address', () => {
    const pages = tracked('*.html')
    expect(pages.length).toBeGreaterThan(0)
    expect(offenders(pages)).toEqual([])
  })

  test("the product's own mail links its typefaces and pictures at the app's own address, and nothing else", async () => {
    const brand = systemBrandOf({ ...dashboardPorts(), appUrl: HOME })
    const ours = [brand.font, brand.mono, brand.logo, brand.logoDark, brand.dots, brand.dotsDark]
    expect(ours.every((address) => address?.startsWith(`${HOME}/`))).toBe(true)
    for (const { letter, values } of DASHBOARD_SYSTEM_LETTER_SAMPLES) {
      const { html } = await systemLetterBody(letter, brand, values)
      expect(fontSources(html).length).toBeGreaterThan(0)
      const shown = loaded(html)
      expect(shown.length).toBeGreaterThan(0)
      expect(shown.filter((address) => !ours.includes(address))).toEqual([])
    }
  })

  test('a starter leaves every picture to the person who uses it, and names none at an address', () => {
    for (const spec of DASHBOARD_STARTER_SPECS) {
      expect(sourcesIn(spec).filter((source) => !SLOT.test(source))).toEqual([])
      const pictures = spec.variables.filter(
        (variable) => variable.kind === DASHBOARD_STARTER_VARIABLE_KINDS.IMAGE,
      )
      expect(pictures.filter((variable) => variable.default !== null)).toEqual([])
    }
  })

  test('the check finds a font or a picture loaded from elsewhere, in every shape a sheet or a page writes one', () => {
    const remote = [
      "@import url('https://fonts.example.net/css2?family=Inter');",
      '@import "//fonts.example.net/inter.css";',
      '@font-face{font-family:Inter;src:url(https://fonts.example.net/inter.woff2) format("woff2")}',
      '<link rel="stylesheet" href="https://fonts.example.net/inter.css">',
      '<link rel="preload" as="font" href="https://fonts.example.net/inter.woff2" crossorigin>',
      '<link rel="icon" href="https://icons.example.net/favicon.ico">',
      '<img src="https://pictures.example.net/face.png" alt="">',
      '<td background="https://pictures.example.net/band.png"></td>',
      '<div style="background:url(https://pictures.example.net/a.png)"></div>',
    ]
    const local = [
      "@import '@fontsource-variable/geist';",
      "@import './design-system.css';",
      '@font-face{font-family:Geist;src:url("/brand/geist.woff2") format("woff2")}',
      '@font-face{font-family:Dot;src:url(data:font/woff2;base64,AAAA) format("woff2")}',
      '<link rel="canonical" href="https://example.com/page">',
      '<img src="/brand/logo.png" alt="">',
      "<img src=\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'/>\" alt=\"\">",
      '<a href="https://example.com/help">Help</a>',
    ]
    expect(remote.map((text) => loadedElsewhere(text).length)).toEqual(remote.map(() => 1))
    expect(local.flatMap(loadedElsewhere)).toEqual([])
  })
})
