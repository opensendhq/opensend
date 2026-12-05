export interface SiteTemplatesSteps {
  DRAFT: 'draft'
  TEST: 'test'
  PUBLISH: 'publish'
  SEND: 'send'
}

export interface SiteTemplatesPublished {
  html: string
  defaults: Record<string, string>
  version: number
}

export interface SiteTemplatesVersion {
  version: number
  published: string
  live: boolean
}

export interface SiteTemplatesVariablesProps {
  names: string[]
  defaults: Record<string, string>
  onChange: (defaults: Record<string, string>) => void
}
