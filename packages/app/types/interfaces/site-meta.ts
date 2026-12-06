export interface SiteCrumb {
  name: string
  path: string
}

export interface SiteShareOptions {
  picture?: string
  kind?: string
  trail?: SiteCrumb[]
  data?: Record<string, unknown>[]
}

export interface SitePageEntry {
  kind: string
  path: string
  title: string
  description: string
  image: string | null
  crumbed: boolean
}
