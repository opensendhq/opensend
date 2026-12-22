export interface RouteStubNode {
  file?: string
  children?: RouteStubNode[]
}

export interface BlogCheckProblems {
  slug: string
  reserved: string
  shared: string
  published: string
  updated: string
  order: string
  author: string
  topics: string
  tags: string
  summary: string
  emDash: string
  tag: (tag: string) => string
  target: (target: string) => string
  cover: (cover: string) => string
  photo: (photo: string) => string
  groupPosts: (count: number) => string
  groupLine: (length: number) => string
  groupLabel: string
}

export interface HeadlessBrowserFault {
  message: string
}

export interface HeadlessBrowserReply {
  id?: number
  result?: Record<string, unknown>
  error?: HeadlessBrowserFault
}

export interface HeadlessBrowserValue {
  value?: unknown
}

export interface HeadlessBrowser {
  send: (method: string, params?: Record<string, unknown>) => Promise<Record<string, unknown>>
  close: () => void
}

export interface HeadlessBrowserMedia {
  name: string
  value: string
}

export interface HeadlessBrowserView {
  width: number
  height: number
}

export interface BlogCoverBox {
  slug: string
  x: number
  y: number
}

export interface BrandDotsLevels {
  CLEAR: 0
  DOT: 1
  BLUE: 2
  SOFT: 3
}

export interface BrandIcon {
  path: string
  pixels: number
}

export interface BrandManifestIcon {
  src: string
  sizes: string
  type: string
}

export interface BrandManifest {
  name: string
  short_name: string
  start_url: string
  display: string
  background_color: string
  theme_color: string
  icons: BrandManifestIcon[]
}

export interface TemplateCheckProblems {
  reserved: string
  preview: (file: string) => string
  picture: (file: string) => string
}

export interface SiteMarkdownNode {
  tag: string
  attrs: Record<string, string>
  children: (SiteMarkdownNode | string)[]
}

export interface SiteMarkdownEntry {
  path: string
  title: string
  description: string
}

export interface SiteMarkdownGroup {
  id: string
  title: () => string
  holds: (path: string) => boolean
}

export interface SiteMarkdownScope {
  origin: string
  segments: Map<string, SiteMarkdownNode>
}

export interface SiteReleaseTrack {
  code: string
  entry: string | null
  published: string | null
  released: string | null
}

export interface SiteReleaseState {
  sdk: SiteReleaseTrack
  cli: SiteReleaseTrack
  python: SiteReleaseTrack
  ruby: SiteReleaseTrack
  go: SiteReleaseTrack
  php: SiteReleaseTrack
  laravel: SiteReleaseTrack
  java: SiteReleaseTrack
  dotnet: SiteReleaseTrack
  rust: SiteReleaseTrack
  server: SiteReleaseTrack
  securityExpires: string
}
