import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  CHATGPT_HINT_REASONS,
  CHATGPT_PLUGIN_FILES,
  CHATGPT_PLUGIN_FOLDER,
  CHATGPT_PLUGIN_MANIFEST,
  CHATGPT_PLUGIN_SERVERS,
  CHATGPT_PLUGIN_SKILL,
} from '#api/constants/chatgpt-plugin'
import { dashboardSandboxAddress } from '#api/constants/dashboard-sandbox'
import { DASHBOARD_SANDBOX_OUTCOMES } from '#api/constants/dashboard-sets'
import { chatgptAddressOf } from '#api/constants/mcp-address'
import {
  PRODUCT_API_URL,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
  PRODUCT_SUPPORT_EMAIL,
} from '#api/constants/product-config'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { chatgptReasons } from '#api/lib/dashboard/chatgpt-reasons'
import { chatgptToolMethods } from '#api/lib/dashboard/chatgpt-tools'

const root = join(import.meta.dir, CHATGPT_PLUGIN_FOLDER)
const textOf = (file: string): string => readFileSync(join(root, file), 'utf8')
const manifest = JSON.parse(textOf(CHATGPT_PLUGIN_MANIFEST))
const listing = manifest.extensions['com.openai']
const face = listing.interface
const tools = new Set(chatgptToolMethods().map(dashboardToolName))

const luminanceOf = (hex: string): number => {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!
}

describe('the plugin for ChatGPT', () => {
  test('holds the files that are zipped and nothing else', () => {
    const found = readdirSync(root, { recursive: true })
      .map(String)
      .filter((file) => statSync(join(root, file)).isFile())
    expect(found.toSorted()).toEqual(CHATGPT_PLUGIN_FILES.toSorted())
  })

  test('carries the name and the links its listing reads', () => {
    expect(manifest).toMatchObject({
      name: PRODUCT_SLUG,
      author: { name: PRODUCT_NAME, email: PRODUCT_SUPPORT_EMAIL, url: PRODUCT_SITE_URL },
      homepage: `${PRODUCT_SITE_URL}${APP_PATHS.DOCS}/mcp`,
      repository: PRODUCT_REPOSITORY_URL,
      license: 'MIT',
    })
    expect(face).toMatchObject({
      displayName: PRODUCT_NAME,
      developerName: PRODUCT_NAME,
      websiteURL: PRODUCT_SITE_URL,
      supportURL: `${PRODUCT_SITE_URL}${APP_PATHS.SUPPORT}`,
      privacyPolicyURL: `${PRODUCT_SITE_URL}${APP_PATHS.PRIVACY}`,
      termsOfServiceURL: `${PRODUCT_SITE_URL}${APP_PATHS.TERMS}`,
    })
  })

  test('stays inside the limits of a listing', () => {
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(manifest.description.length).toBeLessThanOrEqual(1024)
    expect(manifest.keywords.length).toBeLessThanOrEqual(25)
    expect(face.displayName.length).toBeLessThanOrEqual(30)
    expect(face.shortDescription.length).toBeLessThanOrEqual(30)
    expect(face.longDescription.length).toBeLessThanOrEqual(4000)
    expect(face.capabilities.length).toBeLessThanOrEqual(20)
    for (const capability of face.capabilities) expect(capability.length).toBeLessThanOrEqual(120)
    expect(new Set(face.defaultPrompt).size).toBe(3)
    for (const prompt of face.defaultPrompt) {
      expect(prompt.length).toBeLessThanOrEqual(128)
      expect(prompt).not.toMatch(/[@\n]/)
    }
    expect(1.05 / (luminanceOf(face.brandColor) + 0.05)).toBeGreaterThanOrEqual(2)
  })

  test('has a square logo of a size the directory takes', () => {
    expect(face.logo).toBe(face.composerIcon)
    const image = readFileSync(join(root, face.logo))
    const [width, height] = [image.readUInt32BE(16), image.readUInt32BE(20)]
    expect(image.subarray(1, 4).toString()).toBe('PNG')
    expect(width).toBe(height)
    expect(width).toBeGreaterThanOrEqual(48)
    expect(width).toBeLessThanOrEqual(4096)
  })

  test('sells nothing and names no price', () => {
    const words = [manifest.description, face.shortDescription, face.longDescription, ...face.capabilities].join(' ')
    expect(words).not.toMatch(/\bfree\b|trial|pricing|\$|\bMCP\b/i)
    expect(listing.review.commerce).toBe(false)
  })

  test('connects to the address for ChatGPT and signs in with OAuth', () => {
    expect(JSON.parse(textOf(CHATGPT_PLUGIN_SERVERS)).mcpServers).toEqual({
      [PRODUCT_SLUG]: {
        type: 'streamable-http',
        url: chatgptAddressOf(PRODUCT_API_URL),
        extensions: {
          'com.openai': {
            auth: {
              type: 'oauth',
              authorizationUrl: `${PRODUCT_API_URL}${API_PATHS.DASHBOARD_OAUTH_AUTHORIZE}`,
              tokenUrl: `${PRODUCT_API_URL}${API_PATHS.DASHBOARD_OAUTH_TOKEN}`,
              registrationUrl: `${PRODUCT_API_URL}${API_PATHS.DASHBOARD_OAUTH_REGISTER}`,
              client: { mode: 'dcr' },
            },
          },
        },
      },
    })
  })

  test('has the cases of the review, and they name tools it has', () => {
    const { positive, negative } = listing.review.test_cases
    expect(positive).toHaveLength(5)
    expect(negative).toHaveLength(3)
    for (const review of positive) {
      expect(review.tools_triggered.split(', ').filter((name: string) => !tools.has(name))).toEqual([])
      expect(review.expected_behavior.length).toBeGreaterThan(20)
    }
    const words = JSON.stringify(positive)
    for (const outcome of [DASHBOARD_SANDBOX_OUTCOMES.DELIVERED, DASHBOARD_SANDBOX_OUTCOMES.BOUNCED]) {
      expect(words).toContain(dashboardSandboxAddress(outcome))
    }
  })

  test('holds no sign-in of the reviewer', () => {
    expect(Object.keys(listing.review).toSorted()).toEqual(['commerce', 'commerce_description', 'test_cases'])
  })

  test('has a skill that names only tools it has', () => {
    const [, header, body] = textOf(CHATGPT_PLUGIN_SKILL).split('---\n')
    const named = Array.from(body!.matchAll(/`([a-z]+_[a-z_]+)`/g), ([, name]) => name!)
    const [, folder] = CHATGPT_PLUGIN_SKILL.split('/')
    expect(header).toContain(`name: ${folder}\n`)
    expect(`${PRODUCT_SLUG}:${folder}`.length).toBeLessThanOrEqual(64)
    expect(header!.split('description: ')[1]!.length).toBeLessThanOrEqual(1024)
    expect(named.length).toBeGreaterThan(10)
    expect(named.filter((name) => !tools.has(name))).toEqual([])
  })

  test('has a reason for every hint of every tool', () => {
    const reasons = chatgptReasons()
    for (const name of tools) expect(reasons).toContain(`## ${name}\n`)
    expect(reasons.match(/^- (readOnly|destructive|openWorld)Hint (true|false): \S/gm)).toHaveLength(tools.size * 3)
    for (const reason of Object.values(CHATGPT_HINT_REASONS)) expect(reasons).toContain(reason)
  })
})
