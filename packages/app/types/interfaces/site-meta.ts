import type { MetaDescriptor } from 'react-router'

export interface SiteCrumb {
  name: string
  path: string
}

export interface SiteShareOptions {
  picture?: string
  kind?: string
  trail?: SiteCrumb[]
  data?: Record<string, unknown>[]
  modified?: string
  entity?: string
}

export interface SiteMetaCopy {
  title?: () => string
  description: () => string
}

export interface SiteMetaExtra {
  description?: string
  modified?: string
  links?: MetaDescriptor[]
  data?: Record<string, unknown>[]
}

export interface SiteSoftwareEntry {
  path: string
  name: string
  version: string
  description: string
  language?: string
  runtimes?: string[]
}

export interface SitePageEntry {
  kind: string
  path: string
  title: string
  description: string
  image: string | null
  crumbed: boolean
  modified?: string
  entity?: string
}
