export interface SiteInboundSteps {
  DOMAIN: 'domain'
  EVENT: 'event'
  READ: 'read'
}

export interface SiteInboundMail {
  id: string
  from: string
  to: string
  subject: string
}
