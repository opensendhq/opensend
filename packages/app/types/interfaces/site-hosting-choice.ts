export interface SiteHostingChoicePage {
  name: string
  url: string
}

export interface SiteHostingChoiceSource {
  id: string
  says: () => string
  pages: SiteHostingChoicePage[]
}

export interface SiteHostingChoiceSourcesProps {
  sources: SiteHostingChoiceSource[]
}
