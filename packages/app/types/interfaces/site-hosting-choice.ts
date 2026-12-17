export interface SiteHostingChoicePage {
  name: string
  url: string
}

export interface SiteHostingChoiceSource {
  id: string
  says: () => string
  pages: SiteHostingChoicePage[]
}

export interface SiteHostingChoiceFloors {
  SENDGRID: number
  RESEND: number
  MAILGUN: number
  POSTMARK: number
}

export interface SiteHostingChoiceSourcesProps {
  sources: SiteHostingChoiceSource[]
}
