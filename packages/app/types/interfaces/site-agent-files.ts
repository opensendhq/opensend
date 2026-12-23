export interface SiteRegistryEntry {
  name: string
  title: string
  description: string
  websiteUrl: string
  remotes: SiteServerRemote[]
}

export interface SiteServerRemote {
  type: string
  url: string
  headers?: Record<string, unknown>[]
  supportedProtocolVersions?: string[]
}

export interface SiteServerIcon {
  src: string
  mimeType: string
  sizes: string[]
}

export interface SiteServerSource {
  url: string
  source: string
}

export interface SiteServerCard {
  $schema: string
  name: string
  version: string
  title: string
  description: string
  websiteUrl: string
  repository: SiteServerSource
  icons: SiteServerIcon[]
  remotes: SiteServerRemote[]
}

export interface SiteAiCatalogHost {
  displayName: string
  identifier: string
  documentationUrl: string
}

export interface SiteAiCatalogEntry {
  identifier: string
  type: string
  url: string
  displayName: string
  description: string
  version: string
}

export interface SiteAiCatalog {
  specVersion: string
  host: SiteAiCatalogHost
  entries: SiteAiCatalogEntry[]
}

export interface SiteSkillEntry {
  name: string
  type: string
  description: string
  url: string
  digest: string
}

export interface SiteSkillsIndex {
  $schema: string
  skills: SiteSkillEntry[]
}
