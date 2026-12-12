export interface AdminTimeKinds {
  PERIOD: 'period'
  SPAN: 'span'
}

export interface AdminUserTabs {
  WORKSPACES: 'workspaces'
  PROFILE: 'profile'
  SESSIONS: 'sessions'
  VISITS: 'visits'
  ACTIVITY: 'activity'
}

export interface AdminWorkspaceTabs {
  USAGE: 'usage'
  MEMBERS: 'members'
  EMAILS: 'emails'
  DOMAINS: 'domains'
  SENDING: 'sending'
  BILLING: 'billing'
  SETTINGS: 'settings'
}

export interface AdminDomainTabs {
  RECORDS: 'records'
  MAILBOXES: 'mailboxes'
  RECEIVED: 'received'
  SENDING: 'sending'
  EVENTS: 'events'
}

export interface AdminVisitTabs {
  PLACE: 'place'
  DEVICE: 'device'
  SOURCE: 'source'
  NETWORK: 'network'
}
