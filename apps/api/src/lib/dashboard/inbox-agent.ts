import { DASHBOARD_LOG_SCOPE, DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_AGENT_ADDRESS_END,
  DASHBOARD_AGENT_ADDRESSES,
  DASHBOARD_AGENT_BY,
  DASHBOARD_AGENT_FOLDER_ACTIONS,
  DASHBOARD_AGENT_FOLDERS,
  DASHBOARD_AGENT_LIMIT,
  DASHBOARD_AGENT_MEMBERS,
  DASHBOARD_AGENT_TOKENS,
  DASHBOARD_AGENT_UNANSWERED,
  DASHBOARD_WRITING_EMAILS,
  DASHBOARD_WRITING_NOTE_MAX,
  DASHBOARD_WRITING_OUTCOMES,
  DASHBOARD_WRITING_TEXT_MAX,
  dashboardAgentSystem,
} from '#api/constants/dashboard-inbox-agent'
import {
  DASHBOARD_DRAFT_KINDS,
  DASHBOARD_INBOX_ACTIONS,
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_RETRY_MS,
  DASHBOARD_INBOX_SOURCES,
  DASHBOARD_LABELS_MAX,
  DASHBOARD_THREAD_ID_FIELD,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS, DASHBOARD_MEMBER_STATUSES } from '#api/constants/dashboard-sets'
import { EMAIL_ADDRESS_MAX, EMAIL_ADDRESS_SHAPE } from '#api/constants/email-address'
import { draftAdded, draftDropped, isUnsent } from '#api/lib/dashboard/draft-rows'
import { labelNamed } from '#api/lib/dashboard/inbox-access'
import { agentWorks } from '#api/lib/dashboard/inbox-join'
import { threadAt } from '#api/lib/dashboard/inbox-rows'
import { threadLabelsOf } from '#api/lib/dashboard/inbox-views'
import { cutText, forwardedSubject, repliedSubject } from '#api/lib/dashboard/mail-text'
import { isoOf } from '#api/lib/dashboard/page'
import { bareAddressOf } from '#api/lib/dashboard/mail-address'
import { threadChanged } from '#api/lib/dashboard/thread-change'
import { answerPeople } from '#api/lib/dashboard/thread-people'
import { modelAsked, objectIn, threadShown } from '#api/lib/dashboard/writing'
import { createLog } from '#api/lib/log'
import type { DashboardMemberRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardAgentDecision,
  DashboardAgentView,
  DashboardDraftFill,
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxRow,
  DashboardThreadChange,
} from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardTeller } from '#api/types/interfaces/dashboard-teller'
import type { DashboardInboxAction } from '#api/types/types/dashboard-inboxes'
import { z } from 'zod'

const log = createLog(DASHBOARD_LOG_SCOPE)

const saidLine = z.string().trim().min(1).max(EMAIL_ADDRESS_MAX).nullable().catch(null)

const agentSaid = z.object({
  needsAttention: z.boolean().catch(true),
  reply: z.string().trim().min(1).max(DASHBOARD_WRITING_TEXT_MAX).nullable().catch(null),
  forward: z
    .object({
      to: z.string().trim().min(1).max(EMAIL_ADDRESS_MAX),
      note: z.string().trim().max(DASHBOARD_WRITING_NOTE_MAX).catch(''),
    })
    .nullable()
    .catch(null),
  labels: z.array(z.string()).max(DASHBOARD_LABELS_MAX).catch([]),
  assignee: saidLine,
  folder: z
    .nativeEnum({ ...DASHBOARD_AGENT_FOLDERS })
    .nullable()
    .catch(null),
})

const addressesIn = (instructions: string): Set<string> =>
  new Set(
    [...instructions.matchAll(DASHBOARD_AGENT_ADDRESSES)]
      .map(([address]) => address.replace(DASHBOARD_AGENT_ADDRESS_END, '').toLowerCase())
      .filter((address) => EMAIL_ADDRESS_SHAPE.test(address)),
  )

const isUntouched = ({ source, createdAt, startedAt }: DashboardInboxDraftRow): boolean =>
  source === DASHBOARD_INBOX_SOURCES.AGENT && createdAt === startedAt

const newerIn = ({ emails, link }: DashboardAgentView): DashboardInboxEmailRow[] =>
  emails.filter(
    ({ id, joinedAt }) =>
      joinedAt > link.joinedAt || (joinedAt === link.joinedAt && id > link.id),
  )

const openReplies = ({ drafts }: DashboardAgentView): DashboardInboxDraftRow[] =>
  drafts.filter((draft) => isUnsent(draft) && draft.kind === DASHBOARD_DRAFT_KINDS.REPLY)

const mayReply = (view: DashboardAgentView): boolean => {
  const { to } = answerPeople(view.link, view.inbox.address, false)
  return (
    to.length > 0 &&
    !to.some((address) => DASHBOARD_AGENT_UNANSWERED.test(address)) &&
    newerIn(view).length === 0 &&
    openReplies(view).every((draft) => isUntouched(draft) && draft.emailId !== view.link.id)
  )
}

const mayForward = ({ inbox, link, drafts }: DashboardAgentView): boolean =>
  addressesIn(inbox.agent.instructions ?? '').size > 0 &&
  !drafts.some(
    ({ kind, emailId }) => kind === DASHBOARD_DRAFT_KINDS.FORWARD && emailId === link.id,
  )

const offeredBy = (view: DashboardAgentView): DashboardInboxAction[] => {
  const { DRAFT_REPLY, FORWARD_THREAD, ADD_LABELS, ASSIGN_THREAD } = DASHBOARD_INBOX_ACTIONS
  const { inbox, thread, members } = view
  return inbox.agent.actions.filter((action) => {
    if (action === DRAFT_REPLY) return mayReply(view)
    if (action === FORWARD_THREAD) return mayForward(view)
    if (action === ADD_LABELS) return inbox.labels.length > 0
    if (action === ASSIGN_THREAD) return members.length > 0 && !thread.assigneeId
    return true
  })
}

const assigneeIn = (
  members: readonly DashboardMemberRow[],
  said: string | null,
): DashboardMemberRow | null => {
  if (!said) return null
  const address = bareAddressOf(said)
  const wanted = said.toLowerCase()
  const known = members.filter(({ email }) => email.toLowerCase() === address)
  const found =
    known.length > 0 ? known : members.filter(({ name }) => name.trim().toLowerCase() === wanted)
  return found.length === 1 ? (found[0] ?? null) : null
}

const allowed = (
  { inbox }: DashboardAgentView,
  offered: readonly DashboardInboxAction[],
  said: DashboardAgentDecision,
): DashboardAgentDecision => {
  const { DRAFT_REPLY, FORWARD_THREAD, ADD_LABELS, ASSIGN_THREAD } = DASHBOARD_INBOX_ACTIONS
  const reply = offered.includes(DRAFT_REPLY) ? said.reply : null
  const to = bareAddressOf(said.forward?.to ?? '')
  const forward =
    said.forward &&
    offered.includes(FORWARD_THREAD) &&
    addressesIn(inbox.agent.instructions ?? '').has(to)
      ? { to, note: said.forward.note }
      : null
  const moves =
    said.folder !== null &&
    offered.includes(DASHBOARD_AGENT_FOLDER_ACTIONS[said.folder]) &&
    !said.needsAttention &&
    !reply &&
    !forward
  return {
    needsAttention: said.needsAttention,
    reply,
    forward,
    labels: offered.includes(ADD_LABELS) ? said.labels : [],
    assignee: offered.includes(ASSIGN_THREAD) ? said.assignee : null,
    folder: moves ? said.folder : null,
  }
}

const viewOf = async (
  { store }: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<DashboardAgentView | null> => {
  const { workspaceId, threadId } = link
  const assigns = inbox.agent.actions.includes(DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD)
  const inThread = { workspaceId, filters: { [DASHBOARD_THREAD_ID_FIELD]: threadId }, offset: 0 }
  const [thread, letter, emails, drafts, members] = await Promise.all([
    threadAt(store, workspaceId, threadId),
    store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, link.id),
    store.rows(DASHBOARD_COLLECTIONS.INBOX_EMAILS, {
      ...inThread,
      limit: DASHBOARD_WRITING_EMAILS,
    }),
    store.rows(DASHBOARD_COLLECTIONS.INBOX_DRAFTS, {
      ...inThread,
      limit: Number.MAX_SAFE_INTEGER,
    }),
    assigns
      ? store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
          workspaceId,
          filters: { status: DASHBOARD_MEMBER_STATUSES.ACTIVE },
          limit: DASHBOARD_AGENT_MEMBERS,
          offset: 0,
          oldestFirst: true,
        })
      : [],
  ])
  const unread = !letter || (letter.bodyCause && !letter.text && !letter.html)
  if (unread || thread?.folder !== DASHBOARD_INBOX_FOLDERS.INBOX) return null
  const view = { inbox, thread, link, emails, drafts, members }
  const overtaken = newerIn(view).some(
    ({ direction }) => direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND,
  )
  return overtaken ? null : view
}

const dataOf = async (
  { store, ports }: DashboardTeller,
  { inbox, thread, link, emails, members }: DashboardAgentView,
  offered: readonly DashboardInboxAction[],
): Promise<Record<string, unknown>> => ({
  now: isoOf(ports.now()),
  inbox: inbox.address,
  thread: {
    labels: threadLabelsOf(thread.labelIds, inbox.labels).map(({ name }) => name),
    emails: await threadShown(store, link, emails),
  },
  ...(offered.includes(DASHBOARD_INBOX_ACTIONS.ADD_LABELS)
    ? { labels: inbox.labels.map(({ name }) => name) }
    : {}),
  ...(offered.includes(DASHBOARD_INBOX_ACTIONS.ASSIGN_THREAD)
    ? { members: members.map(({ name, email }) => ({ name, email })) }
    : {}),
})

const draftsMade = async (
  teller: DashboardTeller,
  view: DashboardAgentView,
  { reply, forward }: DashboardAgentDecision,
): Promise<void> => {
  const { inbox, thread, link } = view
  const blank = { cc: [], bcc: [], html: null, files: [], withFiles: true }
  const fills: DashboardDraftFill[] = [
    ...(reply
      ? [
          {
            ...blank,
            kind: DASHBOARD_DRAFT_KINDS.REPLY,
            to: answerPeople(link, inbox.address, false).to,
            subject: cutText(repliedSubject(thread.subject), DASHBOARD_TEXT_MAX),
            text: reply,
          },
        ]
      : []),
    ...(forward
      ? [
          {
            ...blank,
            kind: DASHBOARD_DRAFT_KINDS.FORWARD,
            to: [forward.to],
            subject: cutText(forwardedSubject(thread.subject), DASHBOARD_TEXT_MAX),
            text: forward.note || null,
          },
        ]
      : []),
  ]
  for (const fill of fills) {
    await draftAdded(teller, inbox, { inbox, thread, link }, fill, DASHBOARD_AGENT_BY)
  }
  if (!reply) return
  for (const stale of openReplies(view)) {
    await draftDropped(teller, inbox, stale, DASHBOARD_AGENT_BY.source, true)
  }
}

const carriedOut = async (
  teller: DashboardTeller,
  view: DashboardAgentView,
  decision: DashboardAgentDecision,
): Promise<void> => {
  const { inbox, thread, link, members } = view
  const fresh = await threadAt(teller.store, link.workspaceId, link.threadId)
  if (fresh?.folder !== DASHBOARD_INBOX_FOLDERS.INBOX) return
  if (fresh.joinedUpTo !== thread.joinedUpTo) return
  const addLabelIds = decision.labels.flatMap((name) => labelNamed(inbox.labels, name)?.id ?? [])
  const assignee = fresh.assigneeId ? null : assigneeIn(members, decision.assignee)
  const change: DashboardThreadChange = {
    ...(addLabelIds.length > 0 ? { addLabelIds } : {}),
    ...(assignee ? { assigneeId: assignee.id } : {}),
    ...(decision.folder ? { folder: decision.folder } : {}),
  }
  if (Object.keys(change).length > 0) {
    await threadChanged(teller, inbox, fresh, change, DASHBOARD_AGENT_BY)
  }
  await draftsMade(teller, view, decision)
}

const stepLeft = async (
  { store, ports }: DashboardTeller,
  link: DashboardInboxEmailRow,
  failed: boolean,
): Promise<void> => {
  const now = ports.now()
  const wait = failed ? DASHBOARD_INBOX_RETRY_MS[link.attempts] : undefined
  await store.adjust(DASHBOARD_COLLECTIONS.INBOX_EMAILS, link.workspaceId, link.id, {
    at: now,
    set:
      wait === undefined
        ? { step: null, dueAt: null, attempts: 0 }
        : { attempts: link.attempts + 1, dueAt: now + wait },
  })
}

const workDone = async (
  teller: DashboardTeller,
  view: DashboardAgentView,
  offered: readonly DashboardInboxAction[],
  instructions: string,
): Promise<boolean> => {
  const { store, ports } = teller
  const { inbox, link } = view
  const { outcome, said } = await modelAsked(store, ports, {
    workspaceId: link.workspaceId,
    limit: DASHBOARD_AGENT_LIMIT,
    tokens: DASHBOARD_AGENT_TOKENS,
    system: dashboardAgentSystem(inbox.address, instructions, inbox.agent.tone, offered),
    data: await dataOf(teller, view, offered),
  })
  const read = agentSaid.safeParse(objectIn(said))
  if (read.success) await carriedOut(teller, view, allowed(view, offered, read.data))
  const { ANSWERED, FAILED } = DASHBOARD_WRITING_OUTCOMES
  return outcome !== FAILED && (outcome !== ANSWERED || read.success)
}

export const agentRan = async (
  teller: DashboardTeller,
  inbox: DashboardInboxRow,
  link: DashboardInboxEmailRow,
): Promise<void> => {
  const { instructions } = inbox.agent
  const works = agentWorks(inbox) && teller.ports.model
  const view = works ? await viewOf(teller, inbox, link) : null
  const offered = view ? offeredBy(view) : []
  if (!view || !instructions || offered.length === 0) return stepLeft(teller, link, false)
  const done = await workDone(teller, view, offered, instructions).catch((cause: unknown) => {
    log.error('inbox_agent_failed', { workspaceId: link.workspaceId, id: link.id, cause })
    return false
  })
  await stepLeft(teller, link, !done)
}
