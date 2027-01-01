import { APP_PATHS } from '#api/constants/app-paths'
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const PRODUCT_CODE = join(REPO, 'packages/app')
const PAGES = join(PRODUCT_CODE, 'components/site/pages')
const MESSAGES = join(REPO, 'packages/messages/messages/en.json')
const SENTENCE_LETTERS = 45
const OWN_TEXTS_AT_LEAST = 40

const READ_SCRIPT = `
import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import { SITE_AGENT_CLIENT_LOADERS } from '@/constants/site-agent-client-loaders'
import { SITE_AGENT_CLIENTS } from '@/constants/site-agent-clients'
const links = HOMEPAGE_SITE_MENUS.flatMap((menu) => menu.groups.flatMap((group) => group.links))
console.log(JSON.stringify({
  clients: Object.keys(SITE_AGENT_CLIENTS),
  loaders: Object.keys(SITE_AGENT_CLIENT_LOADERS),
  links: links.flatMap((link) => (link.to ? [link.to] : [])),
}))`

type Read = { clients: string[]; loaders: string[]; links: string[] }
type Texts = { [key: string]: string | Texts }

const read = ((): Read => {
  const run = Bun.spawnSync(['bun', '-e', READ_SCRIPT], {
    cwd: PRODUCT_CODE,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString()) as Read
})()

const under = `${APP_PATHS.AGENTS}/`
const menu = [...new Set(read.links.filter((link) => link.startsWith(under)))]
const slugs = new Set(read.loaders.map((path) => path.slice(under.length)))

const textsOf = (texts: Texts): string[] =>
  Object.values(texts).flatMap((text) => (typeof text === 'string' ? [text] : textsOf(text)))

const guides = ((): [string, string[]][] => {
  const messages = JSON.parse(readFileSync(MESSAGES, 'utf8')) as {
    site: { agentClient: Texts }
  }
  return Object.entries(messages.site.agentClient).flatMap(([client, texts]) =>
    typeof texts === 'string' ? [] : [[client, textsOf(texts)] as [string, string[]]],
  )
})()

describe('the page of an AI client', () => {
  test('is there for every client of the menu, and no other', () => {
    expect([...read.loaders].sort()).toEqual([...menu].sort())
    expect(read.loaders).toHaveLength(read.clients.length)
  })

  test('loads the guide of its own client and no other', () => {
    const guide = /from '@\/constants\/site-agent-client-([a-z0-9-]+)'/g
    const files = readdirSync(PAGES).filter((name) => name.startsWith('site-agent-client'))
    for (const name of files) {
      const own = name.replace(/^site-agent-client-?|\.tsx$/g, '')
      const found = [...readFileSync(join(PAGES, name), 'utf8').matchAll(guide)].map(([, id]) => id)
      expect({ name, found }).toEqual({ name, found: slugs.has(own) ? [own] : [] })
    }
  })

  test('says what holds for that client: no sentence stands on two of the pages', () => {
    expect(guides).toHaveLength(read.clients.length)
    const seen = new Map<string, string>()
    const twice: string[] = []
    for (const [client, texts] of guides) {
      expect(texts.length).toBeGreaterThan(OWN_TEXTS_AT_LEAST)
      for (const text of new Set(texts.filter((each) => each.length >= SENTENCE_LETTERS))) {
        const other = seen.get(text)
        if (other) twice.push(`${other}, ${client}: ${text}`)
        seen.set(text, client)
      }
    }
    expect(twice).toEqual([])
  })
})
