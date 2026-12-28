import type {
  DashboardInboxActionLook,
  DashboardInboxAgentValues,
  DashboardInboxExample,
  DashboardInboxStartValues,
} from '@/types/interfaces/dashboard-inboxes'
import type {
  DashboardDraftKind,
  DashboardInboxAction,
  DashboardInboxTone,
} from '@repo/api/types/types/dashboard-inboxes'
import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_TONES,
} from '@repo/api/constants/dashboard-inboxes'
import {
  Archive,
  ArrowBendDoubleUpRight,
  ArrowBendUpLeft,
  Bug,
  Handshake,
  Headset,
  Tag,
  Trash,
  UserPlus,
  WarningOctagon,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_INBOXES_DESCRIPTION = (): string => m['dashboard.inboxes.description']()

export const DASHBOARD_INBOX_BLANK: DashboardInboxStartValues = {
  local: '',
  domain: '',
  name: '',
  fromName: '',
  forwarding: false,
}

export const DASHBOARD_INBOX_AT: string = '@'

export const DASHBOARD_LABEL_DOT_CLASS: string = 'size-2 shrink-0 rounded-full'

export const DASHBOARD_INBOX_AGENT_BLANK: DashboardInboxAgentValues = {
  instructions: '',
  tone: null,
  actions: [],
}

export const DASHBOARD_TONE_LABELS: Record<DashboardInboxTone, () => string> = {
  [DASHBOARD_INBOX_TONES.CONCISE_PROFESSIONAL]: () =>
    m['dashboard.inbox.tones.conciseProfessional'](),
  [DASHBOARD_INBOX_TONES.CONCISE_CASUAL]: () => m['dashboard.inbox.tones.conciseCasual'](),
  [DASHBOARD_INBOX_TONES.EXPANDED_PROFESSIONAL]: () =>
    m['dashboard.inbox.tones.expandedProfessional'](),
  [DASHBOARD_INBOX_TONES.EXPANDED_CASUAL]: () => m['dashboard.inbox.tones.expandedCasual'](),
}

export const DASHBOARD_TONE_SAMPLES: Record<DashboardInboxTone, () => string> = {
  [DASHBOARD_INBOX_TONES.CONCISE_PROFESSIONAL]: () =>
    m['dashboard.inbox.toneSamples.conciseProfessional'](),
  [DASHBOARD_INBOX_TONES.CONCISE_CASUAL]: () => m['dashboard.inbox.toneSamples.conciseCasual'](),
  [DASHBOARD_INBOX_TONES.EXPANDED_PROFESSIONAL]: () =>
    m['dashboard.inbox.toneSamples.expandedProfessional'](),
  [DASHBOARD_INBOX_TONES.EXPANDED_CASUAL]: () => m['dashboard.inbox.toneSamples.expandedCasual'](),
}

export const DASHBOARD_AGENT_ACTION_LOOKS: Record<DashboardInboxAction, DashboardInboxActionLook> =
  {
    [DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY]: {
      icon: ArrowBendUpLeft,
      label: () => m['dashboard.inbox.agentActions.draftReply.label'](),
      hint: () => m['dashboard.inbox.agentActions.draftReply.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.FORWARD_THREAD]: {
      icon: ArrowBendDoubleUpRight,
      label: () => m['dashboard.inbox.agentActions.forwardThread.label'](),
      hint: () => m['dashboard.inbox.agentActions.forwardThread.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.ADD_LABELS]: {
      icon: Tag,
      label: () => m['dashboard.inbox.agentActions.addLabels.label'](),
      hint: () => m['dashboard.inbox.agentActions.addLabels.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD]: {
      icon: UserPlus,
      label: () => m['dashboard.inbox.agentActions.assignThread.label'](),
      hint: () => m['dashboard.inbox.agentActions.assignThread.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.ARCHIVE]: {
      icon: Archive,
      label: () => m['dashboard.inbox.agentActions.archive.label'](),
      hint: () => m['dashboard.inbox.agentActions.archive.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.MARK_AS_SPAM]: {
      icon: WarningOctagon,
      label: () => m['dashboard.inbox.agentActions.markAsSpam.label'](),
      hint: () => m['dashboard.inbox.agentActions.markAsSpam.hint'](),
    },
    [DASHBOARD_INBOX_ACTIONS.MOVE_TO_TRASH]: {
      icon: Trash,
      label: () => m['dashboard.inbox.agentActions.moveToTrash.label'](),
      hint: () => m['dashboard.inbox.agentActions.moveToTrash.hint'](),
    },
  }

export const DASHBOARD_AGENT_ACTION_ORDER: DashboardInboxAction[] = [
  DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY,
  DASHBOARD_INBOX_ACTIONS.FORWARD_THREAD,
  DASHBOARD_INBOX_ACTIONS.ADD_LABELS,
  DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD,
  DASHBOARD_INBOX_ACTIONS.ARCHIVE,
  DASHBOARD_INBOX_ACTIONS.MARK_AS_SPAM,
  DASHBOARD_INBOX_ACTIONS.MOVE_TO_TRASH,
]

export const DASHBOARD_AGENT_EXAMPLES: DashboardInboxExample[] = [
  {
    id: 'support',
    icon: Headset,
    label: () => m['dashboard.inbox.examples.support.label'](),
    text: () => m['dashboard.inbox.examples.support.text'](),
    actions: [DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY, DASHBOARD_INBOX_ACTIONS.MARK_AS_SPAM],
  },
  {
    id: 'sales',
    icon: Handshake,
    label: () => m['dashboard.inbox.examples.sales.label'](),
    text: () => m['dashboard.inbox.examples.sales.text'](),
    actions: [DASHBOARD_INBOX_ACTIONS.DRAFT_REPLY, DASHBOARD_INBOX_ACTIONS.ARCHIVE],
  },
  {
    id: 'alerts',
    icon: Bug,
    label: () => m['dashboard.inbox.examples.alerts.label'](),
    text: () => m['dashboard.inbox.examples.alerts.text'](),
    actions: [DASHBOARD_INBOX_ACTIONS.ADD_LABELS, DASHBOARD_INBOX_ACTIONS.ARCHIVE],
  },
]

export const DASHBOARD_AGENT_TEXT_ROWS: number = 8

export const DASHBOARD_DRAFT_KIND_LABELS: Record<DashboardDraftKind, () => string> = {
  [DASHBOARD_DRAFT_KINDS.NEW]: () => m['dashboard.inbox.draftKinds.new'](),
  [DASHBOARD_DRAFT_KINDS.REPLY]: () => m['dashboard.inbox.draftKinds.reply'](),
  [DASHBOARD_DRAFT_KINDS.FORWARD]: () => m['dashboard.inbox.draftKinds.forward'](),
}
