import {
  emailRoomOf,
  limitLookAt,
  settleEmails,
  takeEmails,
  whileTaken,
  workspaceWithRoom,
} from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_ANSWERED_ENOUGH,
  DASHBOARD_AUTOMATIC_ANSWER,
  DASHBOARD_AUTOMATIC_HEADER,
  DASHBOARD_AUTOMATION_EMAIL_SALT,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_EMAIL_CAME_EMPTY,
  DASHBOARD_EMAIL_NOT_ONE_ADDRESS,
  DASHBOARD_NO_PROVIDER,
  DASHBOARD_PROBLEM_EMPTY_EMAIL,
  DASHBOARD_PROBLEM_LIMIT,
  DASHBOARD_PROBLEM_SENDER,
  DASHBOARD_PROBLEM_TEMPLATE,
  DASHBOARD_REFERENCES_HEADER,
  DASHBOARD_REPLY_DATA_KEY,
  DASHBOARD_REPLY_HEADER,
  DASHBOARD_RETRIES_SPENT,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_RUN_STEP_SEPARATOR,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_TEST_SUBJECT,
  DASHBOARD_WINDOW_CLOSED,
  dashboardMissingVariables,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_UNSUBSCRIBE_KEY,
  dashboardUnsubscribeFooterHtml,
  dashboardUnsubscribeFooterText,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_NO_FALLBACKS,
  DASHBOARD_STEP_TOPIC_GONE,
  dashboardStepTopicSkipped,
} from '#api/constants/dashboard-email-topics'
import {
  DASHBOARD_EMAIL_QUEUED_DETAIL,
  DASHBOARD_EMAIL_SENT_DETAIL,
  DASHBOARD_LIMIT_IDS,
} from '#api/constants/dashboard'
import { DASHBOARD_EMAIL_HEADER_VALUE } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import {
  fallbacksOf,
  senderDomainOf,
  topicRowOf,
} from '#api/lib/dashboard/automation-session'
import {
  DASHBOARD_INBOX_JOINING,
  DASHBOARD_INBOX_SOURCES,
} from '#api/constants/dashboard-inboxes'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { begun } from '#api/lib/dashboard/ask-once'
import { capHeld, sendRecorded } from '#api/lib/dashboard/automation-cap'
import { insideWindow, personZoneOf, windowOpensAt } from '#api/lib/dashboard/automation-time'
import { failedTriesOf, passKeyOf, slotValuesOf } from '#api/lib/dashboard/automation-values'
import {
  bodyWithLink,
  unsubscribeHeadersOf,
  unsubscribeLinkOf,
} from '#api/lib/dashboard/broadcast-send'
import { contactByEmail } from '#api/lib/dashboard/contact-rows'
import { publishedTemplateOf } from '#api/lib/dashboard/template-named'
import { countedOf, emailEventOf, emailPlain } from '#api/lib/dashboard/email-shape'
import { topicLeaveOf } from '#api/lib/dashboard/email-topic'
import { handOver, linkAsked } from '#api/lib/dashboard/hand-over'
import { sentJoined } from '#api/lib/dashboard/inbox-join'
import { answeredEnough, echoExpected } from '#api/lib/dashboard/mail-loops'
import { countMetric } from '#api/lib/dashboard/metrics'
import { dashboardKeyedId } from '#api/lib/dashboard/ports'
import { sandboxOutcomeOf } from '#api/lib/dashboard/sandbox'
import { bareAddressOf, holdsOneAddress } from '#api/lib/dashboard/mail-address'
import { letterThatFits } from '#api/lib/dashboard/letter-size'
import {
  filledSlots,
  filledSubject,
  slotsIn,
  slotsWithoutValue,
} from '#api/lib/dashboard/slots'
import { waitReasonOf } from '#api/lib/dashboard/transport-result'
import { tellerFrom, told } from '#api/lib/dashboard/teller'
import { templateBodyOf } from '#api/lib/dashboard/template-body'
import type {
  DashboardAutomationRunRow,
  DashboardAutomationStep,
  DashboardRenderedEmail,
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardContactRow,
  DashboardEmailRow,
  DashboardTemplateBody,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardStepAsked } from '#api/types/interfaces/dashboard-trips'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type { DashboardAutomationPauseReason } from '#api/types/types/dashboard-automations'

export const honorsUnsubscribes = (frame: DashboardStepFrame): boolean =>
  !frame.run.test &&
  frame.settings.respectUnsubscribes &&
  frame.automation.live?.trigger.event !== DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED

export const heldStep = (
  frame: DashboardStepFrame,
  reason: DashboardAutomationPauseReason,
  detail: string,
): DashboardStepResult =>
  frame.run.test
    ? {
        move: DASHBOARD_STEP_MOVES.END,
        outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
        detail,
        status: DASHBOARD_RUN_STATUSES.FAILED,
        reason: DASHBOARD_RUN_REASONS.STEP_FAILED,
      }
    : {
        move: DASHBOARD_STEP_MOVES.HOLD,
        outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
        detail,
        pause: reason,
      }

const onTopic = (frame: DashboardStepFrame): boolean =>
  Boolean(frame.step.topicId) && !frame.step.to && !frame.run.test

const readerOf = async (frame: DashboardStepFrame): Promise<DashboardContactRow | null> => {
  const { run, person, session, step } = frame
  const asked = onTopic(frame) || (honorsUnsubscribes(frame) && !step.to)
  if (person.contact || !asked) return person.contact
  return contactByEmail(session.store, run.workspaceId, run.email)
}

const topicSkipOf = (
  topic: DashboardTopicRow | null,
  reader: DashboardContactRow | null,
): string | null => {
  if (!topic) return DASHBOARD_STEP_TOPIC_GONE
  const reason = topicLeaveOf(topic, reader)
  return reason === null ? null : dashboardStepTopicSkipped(topic.name, reason)
}

const linkFor = (
  frame: DashboardStepFrame,
  reader: DashboardContactRow | null,
  topic: DashboardTopicRow | null,
): Promise<string> => {
  if (!reader || frame.step.to) return Promise.resolve('')
  if (!topic && !honorsUnsubscribes(frame)) return Promise.resolve('')
  return unsubscribeLinkOf(frame.session.ports, reader.workspaceId, reader.id, topic?.id ?? null)
}

export const stepEmailSource = (
  step: DashboardAutomationStep,
  live: DashboardTemplateBody | null,
  templateId: string | null,
): DashboardRenderedEmail => ({
  subject: (step.subject || live?.subject || '').trim(),
  html: (live ? live.html : step.html) || null,
  text: step.text || live?.text || null,
  templateId,
})

export const stepEmailBare = (source: DashboardRenderedEmail): boolean =>
  !source.subject || (!source.html && !source.text)

const renderedOf = (
  frame: DashboardStepFrame,
  values: Record<string, string>,
  link: string,
  source: DashboardRenderedEmail,
): DashboardRenderedEmail | string[] | null => {
  const html = bodyWithLink(source.html, link, dashboardUnsubscribeFooterHtml)
  const text = bodyWithLink(source.text, link, dashboardUnsubscribeFooterText)
  const needed = [...new Set([...slotsIn(source.subject), ...slotsIn(html ?? ''), ...slotsIn(text ?? '')])]
  const missing = slotsWithoutValue(needed, values)
  if (missing.length > 0) return missing
  const subject = filledSubject(source.subject, values)
  if (!subject) return null
  return {
    subject: frame.run.test ? `${DASHBOARD_TEST_SUBJECT}${subject}` : subject,
    ...letterThatFits({
      html: html === null ? null : filledSlots(html, values, true),
      text: text === null ? null : filledSlots(text, values, false),
    }),
    templateId: source.templateId,
  }
}

const answersMail = ({ run }: DashboardStepFrame): boolean =>
  run.source === DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED

const answerHeaders = (frame: DashboardStepFrame): Record<string, string> => {
  if (!answersMail(frame)) return {}
  const replied = frame.run.data[DASHBOARD_REPLY_DATA_KEY]
  return {
    [DASHBOARD_AUTOMATIC_HEADER]: DASHBOARD_AUTOMATIC_ANSWER,
    ...(typeof replied === 'string' && DASHBOARD_EMAIL_HEADER_VALUE.test(replied)
      ? { [DASHBOARD_REPLY_HEADER]: replied, [DASHBOARD_REFERENCES_HEADER]: replied }
      : {}),
  }
}

const limitStep = (
  frame: DashboardStepFrame,
  workspace: DashboardWorkspaceRow | null,
  limitId: DashboardLimitId,
): DashboardStepResult =>
  frame.run.test || frame.automation.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE
    ? {
        ...heldStep(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT, DASHBOARD_PROBLEM_LIMIT),
        limitId,
      }
    : {
        move: DASHBOARD_STEP_MOVES.WAIT,
        outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
        detail: DASHBOARD_PROBLEM_LIMIT,
        until: workspace ? limitLookAt(workspace, frame.now) : frame.now,
      }

const dedupeOf = (run: DashboardAutomationRunRow, step: DashboardAutomationStep): string => {
  const tries = failedTriesOf(run, step.id)
  return [run.id, passKeyOf(run, step.id), ...(tries > 0 ? [tries] : [])].join(
    DASHBOARD_RUN_STEP_SEPARATOR,
  )
}

const sentStep = (
  step: DashboardAutomationStep,
  emailId: string,
  detail: string,
): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.NEXT,
  outcome: DASHBOARD_STEP_OUTCOMES.SENT,
  detail,
  to: step.next ?? null,
  emailId,
})

const listedStep = async (
  { session: { store, ports }, run, step, now }: DashboardStepFrame,
  email: DashboardEmailRow,
  detail: string,
): Promise<DashboardStepResult> => {
  const { FAILED } = DASHBOARD_EMAIL_STATUSES
  const kept = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...email,
    status: FAILED,
    events: [...email.events, { type: FAILED, at: now, detail }],
  })
  await told(tellerFrom(store, ports), run.workspaceId, [
    { type: DASHBOARD_WEBHOOK_EVENTS.EMAIL_FAILED, data: emailEventOf(kept, detail) },
  ])
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
    detail,
    to: step.next ?? null,
    emailId: kept.id,
  }
}

const simulatedFor = (person: string, to: string): boolean =>
  sandboxOutcomeOf(person) !== null || sandboxOutcomeOf(to) !== null

const stepAsked = (frame: DashboardStepFrame): DashboardStepAsked => {
  const { session, run, step } = frame
  const { store, ports } = session
  const { workspaceId } = run
  if (step.from) begun(senderDomainOf(session, workspaceId, step.from))
  return {
    reader: begun(readerOf(frame)),
    topic: begun(
      onTopic(frame)
        ? topicRowOf(session, workspaceId, step.topicId ?? '')
        : Promise.resolve(null),
    ),
    capped: begun(capHeld(frame)),
    template: begun(
      step.template
        ? publishedTemplateOf(store, workspaceId, step.template)
        : Promise.resolve(null),
    ),
    fallbacks: begun(fallbacksOf(session, workspaceId)),
    link: sandboxOutcomeOf(run.email) === null ? linkAsked(ports, workspaceId) : undefined,
  }
}

export const sendStepEmail = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, automation, settings, run, step, person, now } = frame
  const { store, ports } = session
  const dedupe = dedupeOf(run, step)
  const emailId = await dashboardKeyedId(
    DASHBOARD_ID_PREFIXES.EMAIL,
    `${DASHBOARD_AUTOMATION_EMAIL_SALT}${dedupe}`,
  )
  const zone = personZoneOf(settings, person, run)
  const open = run.test || insideWindow(settings.window, now, zone)
  const asked = open ? stepAsked(frame) : null
  if (await store.get(DASHBOARD_COLLECTIONS.EMAILS, run.workspaceId, emailId)) {
    return sentStep(step, emailId, '')
  }
  if (!asked) {
    return {
      move: DASHBOARD_STEP_MOVES.WAIT,
      outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
      detail: DASHBOARD_WINDOW_CLOSED,
      until: windowOpensAt(settings.window, now, zone),
    }
  }
  const reader = await asked.reader
  const marketing = honorsUnsubscribes(frame) && Boolean(reader) && !step.to
  if (marketing && reader?.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
      detail: '',
      status: DASHBOARD_RUN_STATUSES.EXITED,
      reason: DASHBOARD_RUN_REASONS.UNSUBSCRIBED,
    }
  }
  const topic = await asked.topic
  const skip = onTopic(frame) ? topicSkipOf(topic, reader) : null
  if (skip !== null) {
    return {
      move: DASHBOARD_STEP_MOVES.NEXT,
      outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
      detail: skip,
      to: step.next ?? null,
    }
  }
  const capped = await asked.capped
  if (capped) return capped
  const template = await asked.template
  if (step.template && !template) {
    return heldStep(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.TEMPLATE, DASHBOARD_PROBLEM_TEMPLATE)
  }
  const live = template ? templateBodyOf(template.published ?? template) : null
  const source = stepEmailSource(step, live, template?.id ?? null)
  if (stepEmailBare(source)) {
    return heldStep(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.TEMPLATE, DASHBOARD_PROBLEM_EMPTY_EMAIL)
  }
  const from = step.from || live?.from || ''
  const domain = await senderDomainOf(session, run.workspaceId, from)
  if (!domain) {
    return heldStep(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.SENDER, DASHBOARD_PROBLEM_SENDER)
  }
  const link = await linkFor(frame, reader, topic)
  const fallbacks = await asked.fallbacks
  const own = slotValuesOf(person, run, link, DASHBOARD_NO_FALLBACKS)
  const base = { ...fallbacks, ...own }
  const values = {
    ...fallbacks,
    ...live?.defaults,
    ...own,
    ...Object.fromEntries(
      Object.entries(step.variables ?? {}).map(([name, value]) => [
        name,
        filledSlots(value, base, false),
      ]),
    ),
    [DASHBOARD_UNSUBSCRIBE_KEY]: link,
  }
  const to = step.to ? filledSlots(step.to, values, false).trim() : run.email
  const answersTo = step.replyTo ? filledSlots(step.replyTo, values, false).trim() : ''
  if (!holdsOneAddress(to) || (answersTo && !holdsOneAddress(answersTo))) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
      detail: DASHBOARD_EMAIL_NOT_ONE_ADDRESS,
      status: DASHBOARD_RUN_STATUSES.FAILED,
      reason: DASHBOARD_RUN_REASONS.STEP_FAILED,
    }
  }
  const simulated = simulatedFor(run.email, to)
  const answers = answersMail(frame) && !run.test && !simulated
  if (
    answers &&
    bareAddressOf(to) === run.email &&
    (await answeredEnough(store, ports, run.workspaceId, to))
  ) {
    return {
      move: DASHBOARD_STEP_MOVES.NEXT,
      outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
      detail: DASHBOARD_ANSWERED_ENOUGH,
      to: step.next ?? null,
    }
  }
  const counted = marketing ? DASHBOARD_LIMIT_IDS.MARKETING : DASHBOARD_LIMIT_IDS.TRANSACTIONAL
  const roomIn = (row: DashboardWorkspaceRow): boolean => emailRoomOf(row, counted) >= 1
  const workspace = await workspaceWithRoom(store, now, run.workspaceId, roomIn)
  if (!simulated && workspace && !roomIn(workspace)) return limitStep(frame, workspace, counted)
  const rendered = renderedOf(frame, values, link, source)
  if (rendered === null) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
      detail: DASHBOARD_EMAIL_CAME_EMPTY,
      status: DASHBOARD_RUN_STATUSES.FAILED,
      reason: DASHBOARD_RUN_REASONS.STEP_FAILED,
    }
  }
  if (Array.isArray(rendered)) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
      detail: dashboardMissingVariables(rendered.join(', ')),
      status: DASHBOARD_RUN_STATUSES.FAILED,
      reason: DASHBOARD_RUN_REASONS.MISSING_VARIABLE,
    }
  }
  const email: DashboardEmailRow = {
    id: emailId,
    workspaceId: run.workspaceId,
    createdAt: now,
    updatedAt: now,
    from,
    to: [to],
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    status: DASHBOARD_EMAIL_STATUSES.QUEUED,
    mode: simulated ? DASHBOARD_MODES.TEST : DASHBOARD_MODES.LIVE,
    domain: domain.name,
    broadcastId: null,
    providerId: null,
    ...emailPlain(),
    replyTo: step.replyTo ? answersTo : live?.replyTo || workspace?.replyTo || null,
    templateId: rendered.templateId,
    topicId: topic?.id ?? null,
    automation: run.test
      ? null
      : { id: automation.id, runId: run.id, stepId: step.id, depth: run.depth },
    events: [
      { type: DASHBOARD_EMAIL_STATUSES.QUEUED, at: now, detail: DASHBOARD_EMAIL_QUEUED_DETAIL },
    ],
  }
  const taking = simulated ? null : await takeEmails(store, ports, run.workspaceId, counted, 1)
  if (!simulated && !taking) return limitStep(frame, workspace, counted)
  if (answers) {
    await echoExpected(store, ports, { from, to }, run.depth + 1)
  }
  const { letter: sent, handed } = await whileTaken(store, ports, taking, () =>
    handOver(
      store,
      ports,
      {
        email,
        files: [],
        dedupe,
        bulk: marketing,
        headers: { ...answerHeaders(frame), ...unsubscribeHeadersOf(link) },
      },
      { opens: domain.openTracking, clicks: domain.clickTracking },
      { link: asked.link },
    ),
  )
  if (handed && !handed.accepted) {
    if (taking) await settleEmails(store, ports, taking, 0)
    if (handed.listed) return listedStep(frame, sent.email, handed.detail)
    const reason = waitReasonOf(handed)
    return handed.unreachable
      ? {
          move: DASHBOARD_STEP_MOVES.RETRY,
          outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
          detail: reason ?? DASHBOARD_RETRIES_SPENT,
          ...(reason ? { patient: true } : {}),
        }
      : {
          move: DASHBOARD_STEP_MOVES.END,
          outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
          detail: handed.detail,
          status: DASHBOARD_RUN_STATUSES.FAILED,
          reason: DASHBOARD_RUN_REASONS.SEND_REFUSED,
        }
  }
  const status = handed?.status ?? DASHBOARD_EMAIL_STATUSES.QUEUED
  const kept = await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...sent.email,
    status,
    providerId: handed?.providerId ?? null,
    events:
      status === email.status
        ? email.events
        : [
            ...email.events,
            { type: status, at: now, detail: handed?.detail || DASHBOARD_EMAIL_SENT_DETAIL },
          ],
  })
  if (taking) {
    await Promise.all([
      settleEmails(store, ports, taking, countedOf(kept)),
      countMetric(store, now, run.workspaceId, domain.name, { sent: countedOf(kept) }),
      afterwards(undefined, 'step_joined', () =>
        sentJoined(tellerFrom(store, ports), kept, {
          ...DASHBOARD_INBOX_JOINING,
          source: DASHBOARD_INBOX_SOURCES.SYSTEM,
        }),
      ),
      run.test || step.to
        ? null
        : sendRecorded(store, run.workspaceId, automation.id, run.email, now),
    ])
  }
  return sentStep(step, emailId, handed ? '' : DASHBOARD_NO_PROVIDER)
}
