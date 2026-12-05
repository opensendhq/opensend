export interface DashboardSystemLetterAction {
  label: string
  href: string
}

export interface DashboardSystemLetter {
  id: string
  subject: string
  preview: string
  eyebrow: string
  title: string
  lines: string[]
  code?: string
  action?: DashboardSystemLetterAction
  notes: string[]
}

export interface DashboardSystemBrand {
  name: string
  home: string | null
  mark: string | null
  font: string | null
}

export interface DashboardSystemShades {
  page: string
  card: string
  edge: string
  ink: string
  muted: string
  rule: string
  well: string
  button: string
  buttonInk: string
}

export interface DashboardSystemLetterBody {
  subject: string
  text: string
  html: string
}

export interface DashboardSystemLetterSample {
  letter: DashboardSystemLetter
  values: Record<string, string>
}

export interface DashboardInvitationSlots {
  WORKSPACE: 'workspace'
  INVITER: 'inviter'
  LINK: 'link'
}

export interface DashboardSystemMailPreview {
  id: string
  path: string
  subject: string
  html: string
}
