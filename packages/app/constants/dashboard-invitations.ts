import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_INVITATIONS_ACTION_ID: string = 'invitations'

export const DASHBOARD_INVITATIONS_ACTION = (): string => m['dashboard.invitations.action']()

export const DASHBOARD_INVITATIONS_DESCRIPTION = (): string =>
  m['dashboard.invitations.description']()

export const DASHBOARD_INVITATIONS_SEEN = (): string => m['dashboard.invitations.seen']()

export const DASHBOARD_INVITATIONS_JOIN = (): string => m['dashboard.invitations.join']()

export const DASHBOARD_INVITATIONS_DECLINE = (): string => m['dashboard.invitations.decline']()

export const DASHBOARD_INVITATIONS_DECLINE_LINE = (): string =>
  m['dashboard.invitations.declineLine']()

export const DASHBOARD_INVITATIONS_DECLINE_ACTION = (): string =>
  m['dashboard.invitations.declineAction']()

export const DASHBOARD_INVITATIONS_DECLINED_TITLE = (): string =>
  m['dashboard.invitations.declinedTitle']()

export const DASHBOARD_INVITATIONS_NOT_DECLINED = (): string =>
  m['dashboard.invitations.notDeclined']()

export const DASHBOARD_INVITATIONS_JOINED_LINE = (): string =>
  m['dashboard.invitations.joinedLine']()

export const DASHBOARD_INVITATIONS_NOT_JOINED = (): string => m['dashboard.invitations.notJoined']()

export const DASHBOARD_INVITATIONS_TITLE = (): string => m['dashboard.invitations.title']()

export const DASHBOARD_INVITATIONS_EMPTY_TITLE = (): string =>
  m['dashboard.invitations.emptyTitle']()

export const DASHBOARD_INVITATIONS_EMPTY_LINE = (): string => m['dashboard.invitations.emptyLine']()

export const DASHBOARD_INVITATIONS_OPEN = (): string => m['dashboard.invitations.open']()

export const DASHBOARD_INVITATIONS_LATER = (): string => m['dashboard.invitations.later']()

export const DASHBOARD_INVITATIONS_OTHER_ACCOUNT = (): string =>
  m['dashboard.invitations.otherAccount']()

export const dashboardInvitationsHeading = (count: number): string =>
  count === 1 ? m['dashboard.invitations.one']() : m['dashboard.invitations.many']({ count })

export const dashboardInvitationsWaiting = (count: number): string =>
  count === 1
    ? m['dashboard.invitations.waitingOne']()
    : m['dashboard.invitations.waitingMany']({ count })

export const dashboardInvitationsFrom = (invitedBy: string, role: string): string =>
  m['dashboard.invitations.from']({ invitedBy, role })

export const dashboardInvitationsUntil = (day: string): string =>
  m['dashboard.invitations.until']({ day })

export const dashboardInvitationsJoinNamed = (workspace: string): string =>
  m['dashboard.invitations.joinNamed']({ workspace })

export const dashboardInvitationsDeclineNamed = (workspace: string): string =>
  m['dashboard.invitations.declineNamed']({ workspace })

export const dashboardInvitationsDeclineTitle = (workspace: string): string =>
  m['dashboard.invitations.declineTitle']({ workspace })

export const dashboardInvitationsDeclinedLine = (workspace: string): string =>
  m['dashboard.invitations.declinedLine']({ workspace })

export const dashboardInvitationsJoinedTitle = (workspace: string): string =>
  m['dashboard.invitations.joinedTitle']({ workspace })

export const dashboardInvitationsSignedInAs = (email: string): string =>
  m['dashboard.invitations.signedInAs']({ email })
