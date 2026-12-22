import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_NAME, PRODUCT_SITE_URL } from '#api/constants/product-config'
import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const RESEND = 'resend'

const READ_SCRIPT = `
import { DOCS_MOVE_GUIDES } from '@/constants/docs-move-heads'
import { DOCS_MOVES } from '@/constants/docs-moves.generated'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { SITE_MIGRATE_LINKS } from '@/constants/site-migrate-links'
import { SITE_MOVE_CUSTOMER_IO } from '@/constants/site-move-customer-io'
import { SITE_MOVE_MAILCHIMP } from '@/constants/site-move-mailchimp'
import { SITE_MOVE_MAILGUN } from '@/constants/site-move-mailgun'
import { SITE_MOVE_POSTMARK } from '@/constants/site-move-postmark'
import { SITE_MOVE_SENDGRID } from '@/constants/site-move-sendgrid'
import { SITE_MOVES_ROWS } from '@/constants/site-moves'
import { SITE_PAGE_LOADERS } from '@/constants/site-pages'
import {
  siteMoveFacts,
  siteMoveGuide,
  siteMovePromptSteps,
  siteMoveQuestions,
  siteMoveSteps,
  siteMoveTerminal,
} from '@/lib/site-move'
const moves = [
  SITE_MOVE_SENDGRID,
  SITE_MOVE_MAILGUN,
  SITE_MOVE_POSTMARK,
  SITE_MOVE_MAILCHIMP,
  SITE_MOVE_CUSTOMER_IO,
]
const said = (fact) => fact.title() + ' ' + fact.line()
console.log(JSON.stringify({
  files: Object.keys(DOCS_MOVES),
  guides: DOCS_MOVE_GUIDES.map((guide) => guide.slug),
  loaders: Object.keys(SITE_PAGE_LOADERS),
  links: SITE_MIGRATE_LINKS.map((link) => link.to),
  rows: Object.fromEntries(SITE_MOVES_ROWS.map((row) => [row.id, row.ways])),
  pages: DOCS_PAGES.filter((page) => moves.some((move) => move.page.slug === page.slug)).map(
    (page) => ({ slug: page.slug, sections: page.sections }),
  ),
  moves: moves.map((move) => ({
    slug: move.head.slug,
    label: move.head.label,
    samples: [move.before, move.after],
    scripts: move.scripts,
    terminal: siteMoveTerminal(move),
    prompt: siteMovePromptSteps(move.head.label, siteMoveGuide(move)),
    said: [
      move.lead(),
      move.rest(),
      ...siteMoveFacts(move).map(said),
      ...siteMoveSteps(move).map(said),
      ...siteMoveQuestions(move).flatMap(({ q, a }) => [q, a]),
    ],
  })),
}))`

type Block = { kind: string; rows?: string[][] }
type Page = { slug: string; sections: { id: string; blocks: Block[] }[] }
type Move = {
  slug: string
  label: string
  samples: string[]
  scripts: string[]
  terminal: string
  prompt: string[]
  said: string[]
}
type Read = {
  files: string[]
  guides: string[]
  loaders: string[]
  links: string[]
  rows: Record<string, string[]>
  pages: Page[]
  moves: Move[]
}

const read = ((): Read => {
  const run = Bun.spawnSync(['bun', '-e', READ_SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString()) as Read
})()

const prerendered = JSON.parse(
  readFileSync(join(REPO, 'apps/web/prerender-routes.json'), 'utf8'),
) as string[]

const sitePath = (slug: string): string => fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: slug })

const guideOf = (slug: string): Page => {
  const page = read.pages.find((candidate) => candidate.slug === slug)
  if (!page) throw new Error(`no guide for ${slug}`)
  return page
}

const movesTable = (slug: string): string[][] =>
  guideOf(slug)
    .sections.filter((section) => section.id === 'moves')
    .flatMap((section) => section.blocks.flatMap((block) => block.rows ?? []))

const wayIn = (slug: string, becomes: RegExp): string => {
  const how = movesTable(slug)
    .filter(([, here = '']) => becomes.test(here))
    .map(([, , way = '']) => way)
    .join(' ')
  if (/MX/.test(how) && becomes.test('received emails')) return 'record'
  if (/\.mjs|The same script/.test(how)) return 'script'
  if (/CSV/.test(how)) return 'file'
  if (/Built again/.test(how)) return 'again'
  if (/A new address/.test(how)) return 'address'
  if (/One call to change/.test(how)) return 'call'
  if (/calls to change/.test(how)) return 'calls'
  return 'none'
}

const BECOMES: Record<string, RegExp> = {
  left: /suppression list/,
  topics: /Topics/,
  people: /Contacts|contacts and properties/,
  templates: /<templates>/,
  automations: /<automations>/,
  webhooks: /<webhooks>/,
  received: /received emails/i,
  code: /`emails\.send`/,
}

const BY_HAND: Record<string, string[]> = { topics: ['mailchimp'] }

describe('the pages for a move from another service', () => {
  test('each service has a page of the site and a guide in the docs', () => {
    expect(read.links).toEqual(read.guides.map(sitePath))
    for (const path of [APP_PATHS.MIGRATE, ...read.links]) {
      expect(read.loaders).toContain(path)
      expect(prerendered).toContain(path)
    }
    expect([RESEND, ...read.moves.map((move) => move.slug)]).toEqual(read.guides)
  })

  test('a page shows samples and scripts there are, and its guide prints them', () => {
    for (const move of read.moves) {
      const printed = JSON.stringify(guideOf(move.slug).sections)
      for (const file of [...move.samples, ...move.scripts]) expect(read.files).toContain(file)
      for (const script of move.scripts) {
        expect(printed).toContain(script)
        expect(move.terminal).toContain(`node ${script}`)
      }
    }
  })

  test('the prompt sends an agent to the guide as Markdown', () => {
    for (const move of read.moves) {
      expect(prerendered).toContain(`/docs/${move.slug}`)
      expect(move.prompt[0]).toContain(`${PRODUCT_SITE_URL}/docs/${move.slug}.md`)
      expect(move.prompt.join(' ')).toContain('OPENSEND_API_KEY')
    }
  })

  test('a page names its own service and no other, and says whose the name is', () => {
    const names = read.moves.map((move) => move.label)
    for (const move of read.moves) {
      const text = move.said.join('\n')
      expect(names.filter((name) => name !== move.label && text.includes(name))).toEqual([])
      expect(text).toContain('trademark')
      expect(text).toContain(`Is ${PRODUCT_NAME} part of ${move.label}?`)
    }
  })

  test('the table of all services says what each guide says', () => {
    expect(Object.keys(read.rows).toSorted()).toEqual(Object.keys(BECOMES).toSorted())
    for (const [row, ways] of Object.entries(read.rows)) {
      const becomes = BECOMES[row] ?? /$^/
      const found = read.moves.map((move) =>
        BY_HAND[row]?.includes(move.slug) ? 'hand' : wayIn(move.slug, becomes),
      )
      expect({ row, ways: ways.slice(1) }).toEqual({ row, ways: found })
    }
  })
})
