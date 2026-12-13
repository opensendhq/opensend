export interface AdminTimeKinds {
  PERIOD: 'period'
  SPAN: 'span'
}

export interface AdminUserTabs {
  OVERVIEW: 'overview'
  WORKSPACES: 'workspaces'
  PROFILE: 'profile'
  SESSIONS: 'sessions'
  VISITS: 'visits'
  ACTIVITY: 'activity'
  MAIL: 'mail'
}

export interface AdminWorkspaceTabs {
  OVERVIEW: 'overview'
  USAGE: 'usage'
  MEMBERS: 'members'
  EMAILS: 'emails'
  DOMAINS: 'domains'
  SENDING: 'sending'
  BILLING: 'billing'
  SETTINGS: 'settings'
}

export interface AdminDomainTabs {
  OVERVIEW: 'overview'
  RECORDS: 'records'
  MAILBOXES: 'mailboxes'
  RECEIVED: 'received'
  SENDING: 'sending'
  EVENTS: 'events'
}

export interface AdminSendTabs {
  OVERVIEW: 'overview'
  PREVIEW: 'preview'
  TEXT: 'text'
  EVENTS: 'events'
  DETAILS: 'details'
  JSON: 'json'
}

export interface AdminSystemMailTabs {
  OVERVIEW: 'overview'
  PREVIEW: 'preview'
  TEXT: 'text'
  EVENTS: 'events'
  CLICKS: 'clicks'
  JSON: 'json'
}

export interface AdminVisitsTabs {
  OVERVIEW: 'overview'
  LIST: 'list'
}

export interface AdminVisitTabs {
  OVERVIEW: 'overview'
  PLACE: 'place'
  DEVICE: 'device'
  SOURCE: 'source'
  NETWORK: 'network'
}
