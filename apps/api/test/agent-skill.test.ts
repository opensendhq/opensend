import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_RECIPIENTS_MAX } from '#api/constants/dashboard'
import { DASHBOARD_BATCH_MAX, DASHBOARD_IDEMPOTENCY_TTL_MS } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_SANDBOX_DOMAIN,
  DASHBOARD_SANDBOX_ORDER,
  DASHBOARD_TEST_KEY_PREFIX,
} from '#api/constants/dashboard-sandbox'
import {
  PRODUCT_API_URL,
  PRODUCT_APP_URL,
  PRODUCT_ENV_PREFIX,
  PRODUCT_KEY_PREFIX,
  PRODUCT_MCP_URL,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'

const ROOT = join(import.meta.dir, '../../..')
const SKILLS = join(ROOT, 'skills')
const DESCRIPTION_MAX = 1024
const LINES_MAX = 500
const EM_DASH = String.fromCharCode(8212)
const ADDRESS = /https:\/\/[^\s>)`"']+/g
const CODE = /```ts\n([\s\S]*?)\n```/g
const COMMAND = new RegExp(`^${PRODUCT_SLUG} (.+)$`, 'gm')
const FLAG = /--([a-z-]+)(?: (\S+))?/g
const TEST_ADDRESS = new RegExp(`([a-z]+)@${DASHBOARD_SANDBOX_DOMAIN.replace('.', '\\.')}`, 'g')
const MS_PER_HOUR = 3_600_000

const text = readFileSync(join(SKILLS, PRODUCT_SLUG, 'SKILL.md'), 'utf8')
const pages = JSON.parse(
  readFileSync(join(ROOT, 'apps/web/prerender-routes.json'), 'utf8'),
) as string[]

type Facts = {
  snippets: Record<string, string>
  commands: string[]
  flags: Record<string, Record<string, string[]>>
  installs: string[]
}

const FACTS_SCRIPT = `
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
const { snippets, resources, languages, laravel, cli } = DOCS_INDEX
console.log(JSON.stringify({
  snippets,
  commands: resources.flatMap((resource) => resource.methods.flatMap((method) => (method.command ? [method.command] : []))),
  flags: Object.fromEntries(
    Object.values(DOCS_METHODS).flat().filter((method) => method.command).map((method) => [
      method.command,
      Object.fromEntries(method.input.map((field) => [field.path, field.values ?? []])),
    ]),
  ),
  installs: [
    \`pip install \${languages.python.package}\`,
    \`gem install \${languages.ruby.package}\`,
    \`go get \${languages.go.package}\`,
    \`composer require \${languages.php.package}\`,
    \`composer require \${laravel.package}\`,
    languages.java.package,
    \`dotnet add package \${languages.dotnet.package}\`,
    \`cargo add \${languages.rust.package}\`,
    \`npm install --global \${cli.package}\`,
  ],
}))`

const readFacts = (): Facts => {
  const run = Bun.spawnSync(['bun', '-e', FACTS_SCRIPT], {
    cwd: join(ROOT, 'packages/app'),
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '' },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

const facts = readFacts()

describe('the skill for coding agents', () => {
  test('is the one folder of skills, named after the product and described for an agent', () => {
    expect(readdirSync(SKILLS)).toEqual([PRODUCT_SLUG])
    const [, head = ''] = text.split('---\n')
    const fields = Object.fromEntries(
      head
        .trim()
        .split('\n')
        .map((line) => [line.slice(0, line.indexOf(': ')), line.slice(line.indexOf(': ') + 2)]),
    )
    expect(fields.name).toBe(PRODUCT_SLUG)
    expect(fields.description).toContain(PRODUCT_NAME)
    expect(fields.description?.length).toBeLessThanOrEqual(DESCRIPTION_MAX)
    expect(fields.license).toBe('MIT')
    expect(text.split('\n').length).toBeLessThan(LINES_MAX)
    expect(text).not.toContain(EM_DASH)
  })

  test('shows only samples the tests of the docs run', () => {
    const samples = [...text.matchAll(CODE)].map((match) => match[1])
    expect(samples).toEqual([
      facts.snippets.firstEmail,
      facts.snippets.sdkIdempotent,
      facts.snippets.sdkErrors,
      facts.snippets.webhookHandler,
    ])
  })

  test('names packages, commands and values that exist', () => {
    expect(facts.installs.filter((install) => !text.includes(install))).toEqual([])
    expect(text).toContain(`npm install ${PRODUCT_PACKAGE}`)
    expect(text).toContain(`${PRODUCT_ENV_PREFIX}_API_KEY`)
    expect(text).toContain(`${PRODUCT_ENV_PREFIX}_API_URL`)
    expect(text).toContain(`\`${PRODUCT_KEY_PREFIX}\``)
    expect(text).toContain(`${PRODUCT_SLUG} ${PRODUCT_MCP_URL}`)
    const used = [...text.matchAll(COMMAND)].map((match) => match[1] ?? '')
    expect(used.length).toBeGreaterThan(0)
    expect(
      used.filter(
        (line) =>
          line !== 'login' &&
          !facts.commands.some((command) => `${PRODUCT_SLUG} ${line}`.startsWith(command)),
      ),
    ).toEqual([])
  })

  test('gives a command only flags and values it takes', () => {
    const wrong = [...text.matchAll(COMMAND)].flatMap(([line, rest = '']) => {
      const command = facts.commands.find((known) => line.startsWith(known))
      return [...rest.matchAll(FLAG)].filter(([, flag = '', value = '']) => {
        const values = command ? facts.flags[command]?.[flag] : undefined
        return !values || (values.length > 0 && !values.includes(value))
      })
    })
    expect(wrong.map(([flag]) => flag)).toEqual([])
  })

  test('says the limits, the test addresses and the time a retry is safe as the API has them', () => {
    expect(text).toContain(`up to ${DASHBOARD_RECIPIENTS_MAX} recipients`)
    expect(text).toContain(`up to ${DASHBOARD_BATCH_MAX} in one call of \`emails.batch\``)
    expect(text).toContain(`within ${DASHBOARD_IDEMPOTENCY_TTL_MS / MS_PER_HOUR} hours`)
    expect(text).toContain(`\`${DASHBOARD_TEST_KEY_PREFIX}\``)
    const outcomes = [...text.matchAll(TEST_ADDRESS)].map(([, name = '']) => name)
    expect(outcomes.length).toBeGreaterThan(0)
    expect(outcomes.filter((name) => !(DASHBOARD_SANDBOX_ORDER as string[]).includes(name))).toEqual([])
  })

  test('leads only to pages and addresses that answer', () => {
    const known = new Set([
      PRODUCT_MCP_URL,
      `${PRODUCT_API_URL}${API_PATHS.DASHBOARD_OPENAPI}`,
      `${PRODUCT_APP_URL}${APP_PATHS.DASHBOARD_API_KEYS}`,
      `${PRODUCT_SITE_URL}${APP_PATHS.LLMS}`,
      ...pages.map((path) => `${PRODUCT_SITE_URL}${path}.md`),
    ])
    const found = [...text.matchAll(ADDRESS)].map((match) => match[0].replace(/[.,:]+$/, ''))
    expect(found.length).toBeGreaterThan(15)
    expect(found.filter((address) => !known.has(address))).toEqual([])
  })
})
