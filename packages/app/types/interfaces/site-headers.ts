export interface SiteHeaderRule {
  path: string
  headers: string[]
}

export interface SiteHeaderLink {
  target: string
  rel: string
  type?: string
}

export interface SiteApiTarget {
  href: string
  type: string
  title?: string
}

export interface SiteApiLinks {
  anchor: string
  'service-desc'?: SiteApiTarget[]
  'service-doc': SiteApiTarget[]
  'service-meta'?: SiteApiTarget[]
  status?: SiteApiTarget[]
}

export interface SiteApiCatalog {
  linkset: SiteApiLinks[]
}
