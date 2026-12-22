export interface SiteCliStepIds {
  INSTALL: 'install'
  SIGN_IN: 'sign-in'
  SEND: 'send'
  LOGS: 'logs'
}

export interface SiteCliGroup {
  id: string
  title: string
  count: number
  to: string
}

export interface SiteCliClient {
  id: string
  name: string
  mark: string
  command: string
}
