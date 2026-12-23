import { DOCS_HEADS } from '@/constants/docs-heads'
import {
  SITE_AI_CATALOG_HOST,
  SITE_AI_CATALOG_MCP,
  SITE_AI_CATALOG_VERSION,
  SITE_MCP_REGISTRY_PROOF,
  SITE_SERVER_CARD_ICONS,
  SITE_SERVER_CARD_ICON_TYPE,
  SITE_SERVER_CARD_SCHEMA,
  SITE_SERVER_CARD_SOURCE,
  SITE_SERVER_CARD_TYPE,
  SITE_SKILLS_SCHEMA,
  SITE_SKILL_DIGEST,
  SITE_SKILL_FIELD,
  SITE_SKILL_TYPE,
} from '@/constants/site-agent-files'
import type {
  SiteAiCatalog,
  SiteRegistryEntry,
  SiteServerCard,
  SiteSkillEntry,
  SiteSkillsIndex,
} from '@/types/interfaces/site-agent-files'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_API_VERSION, DASHBOARD_MCP_VERSIONS } from '@repo/api/constants/dashboard'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_SITE_URL,
} from '@repo/api/constants/product-config'
import { createHash } from 'node:crypto'

export const siteRegistryProof = (origin: string): string | null =>
  origin === PRODUCT_SITE_URL ? SITE_MCP_REGISTRY_PROOF : null

export const siteServerCard = (origin: string, entry: SiteRegistryEntry): SiteServerCard => ({
  $schema: SITE_SERVER_CARD_SCHEMA,
  name: entry.name,
  version: DASHBOARD_API_VERSION,
  title: entry.title,
  description: entry.description,
  websiteUrl: entry.websiteUrl,
  repository: { url: PRODUCT_REPOSITORY_URL, source: SITE_SERVER_CARD_SOURCE },
  icons: Object.entries(SITE_SERVER_CARD_ICONS).map(([path, size]) => ({
    src: `${origin}${path}`,
    mimeType: SITE_SERVER_CARD_ICON_TYPE,
    sizes: [size],
  })),
  remotes: entry.remotes.map((remote) => ({
    ...remote,
    supportedProtocolVersions: [...DASHBOARD_MCP_VERSIONS],
  })),
})

export const siteAiCatalog = (origin: string, entry: SiteRegistryEntry): SiteAiCatalog => ({
  specVersion: SITE_AI_CATALOG_VERSION,
  host: {
    displayName: PRODUCT_NAME,
    identifier: SITE_AI_CATALOG_HOST,
    documentationUrl: `${origin}${fillPath(APP_PATHS.DOCS_TOPIC, { topic: DOCS_HEADS.MCP.slug })}`,
  },
  entries: [
    {
      identifier: SITE_AI_CATALOG_MCP,
      type: SITE_SERVER_CARD_TYPE,
      url: `${origin}${APP_PATHS.MCP_SERVER_CARD}`,
      displayName: entry.title,
      description: entry.description,
      version: DASHBOARD_API_VERSION,
    },
  ],
})

export const siteSkillPath = (skill: string): string => fillPath(APP_PATHS.AGENT_SKILL, { skill })

const skillEntry = (text: string): SiteSkillEntry => {
  const fields = Object.fromEntries(
    [...text.matchAll(SITE_SKILL_FIELD)].map(([, field = '', value = '']) => [field, value]),
  )
  const name = fields.name ?? ''
  return {
    name,
    type: SITE_SKILL_TYPE,
    description: fields.description ?? '',
    url: siteSkillPath(name),
    digest: `${SITE_SKILL_DIGEST}:${createHash(SITE_SKILL_DIGEST).update(text).digest('hex')}`,
  }
}

export const siteSkillsIndex = (skills: string[]): SiteSkillsIndex => ({
  $schema: SITE_SKILLS_SCHEMA,
  skills: skills.map(skillEntry),
})
