import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  PRODUCT_MCP_URL,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SITE_URL,
  PRODUCT_SLUG,
} from '#api/constants/product-config'

const root = join(import.meta.dir, '../../../plugins/claude')
const textOf = (file: string): string => readFileSync(join(root, file), 'utf8')

describe('the plugin for Claude', () => {
  test('carries the name, the links and the version its listing reads', () => {
    const manifest = JSON.parse(textOf('.claude-plugin/plugin.json'))
    expect(manifest).toMatchObject({
      name: PRODUCT_SLUG,
      displayName: PRODUCT_NAME,
      author: { name: PRODUCT_NAME, url: PRODUCT_SITE_URL },
      homepage: PRODUCT_SITE_URL,
      repository: PRODUCT_REPOSITORY_URL,
      license: 'MIT',
      documentationUrl: `${PRODUCT_SITE_URL}${APP_PATHS.DOCS}/mcp`,
      supportUrl: `${PRODUCT_SITE_URL}${APP_PATHS.SUPPORT}`,
      privacyPolicyUrl: `${PRODUCT_SITE_URL}${APP_PATHS.PRIVACY}`,
      termsOfServiceUrl: `${PRODUCT_SITE_URL}${APP_PATHS.TERMS}`,
    })
    expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(manifest.description).toContain(PRODUCT_NAME)
    expect(existsSync(join(root, manifest.icon))).toBe(true)
  })

  test('connects to the MCP server and runs nothing', () => {
    expect(JSON.parse(textOf('.mcp.json'))).toEqual({
      mcpServers: { [PRODUCT_SLUG]: { type: 'http', url: PRODUCT_MCP_URL } },
    })
    const readme = textOf('README.md')
    expect(readme).toContain(PRODUCT_MCP_URL)
    expect(readme.split(/\s+/).length).toBeGreaterThan(40)
  })
})
