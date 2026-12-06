import { countEmails, emailRoomOf, workspaceNow } from '#api/lib/dashboard/plan-usage'
import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_EMAIL_CAME_EMPTY,
  DASHBOARD_NO_PROVIDER,
  DASHBOARD_PROBLEM_EMPTY_EMAIL,
  DASHBOARD_PROBLEM_LIMIT,
  DASHBOARD_PROBLEM_SENDER,
  DASHBOARD_PROBLEM_TEMPLATE,
  DASHBOARD_REFERENCES_HEADER,
  DASHBOARD_REPLY_DATA_KEY,
  DASHBOARD_REPLY_HEADER,
  DASHBOARD_RETRY_LATER,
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
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_KEY,
  DASHBOARD_UNSUBSCRIBE_ONE_CLICK,
  DASHBOARD_UNSUBSCRIBE_POST_HEADER,
  dashboardUnsubscribeFooterHtml,
  dashboardUnsubscribeFooterText,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_EMAIL_QUEUED_DETAIL,
  DASHBOARD_EMAIL_SENT_DETAIL,
  DASHBOARD_LIMIT_IDS,
} from '#api/constants/dashboard'
import { DASHBOARD_LINE_BREAKS } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { senderDomainOf } from '#api/lib/dashboard/automation-session'
import { insideWindow, windowOpensAt } from '#api/lib/dashboard/automation-time'
import { failedTriesOf, slotValuesOf } from '#api/lib/dashboard/automation-values'
import { bodyWithLink, unsubscribeTokenOf } from '#api/lib/dashboard/broadcast-send'
import { publishedTemplateOf } from '#api/lib/dashboard/email-draft'
import { emailPlain } from '#api/lib/dashboard/email-shape'
import { handOver } from '#api/lib/dashboard/hand-over'
import { countMetric } from '#api/lib/dashboard/metrics'
import { sandboxOutcomeOf } from '#api/lib/dashboard/sandbox'
import { filledSlots, slotsIn } from '#api/lib/dashboard/slots'
import { templateBodyOf } from '#api/lib/dashboard/template-body'
import type {
  DashboardAutomationStep,
  DashboardRenderedEmail,
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardEmailRow, DashboardTemplateBody } from '#api/types/interfaces/dashboard'
import type { DashboardAutomationPauseReason } from '#api/types/types/dashboard-automations'

export const honorsUnsubscribes = (frame: DashboardStepFrame): boolean =>
  !frame.run.test &&
  frame.settings.respectUnsubscribes &&
  frame.automation.live?.trigger.event !== DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED

const held = (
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

const unsubscribeLinkOf = async (frame: DashboardStepFrame): Promise<string> => {
  const { ports } = frame.session
  const contact = frame.person.contact
  if (!honorsUnsubscribes(frame) || !contact || frame.step.to || !ports.apiUrl) return ''
  const token = await unsubscribeTokenOf(ports, contact.workspaceId, contact.id)
  return token ? `${ports.apiUrl}${fillPath(API_PATHS.DASHBOARD_UNSUBSCRIBE, { token })}` : ''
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
  const missing = needed.filter((name) => values[name] === undefined)
  if (missing.length > 0) return missing
  const subject = filledSlots(source.subject, values, false).replace(DASHBOARD_LINE_BREAKS, ' ').trim()
  if (!subject) return null
  return {
    subject: frame.run.test ? `${DASHBOARD_TEST_SUBJECT}${subject}` : subject,
    html: html === null ? null : filledSlots(html, values, true),
    text: text === null ? null : filledSlots(text, values, false),
    templateId: source.templateId,
  }
}

const threadHeaders = (frame: DashboardStepFrame): Record<string, string> => {
  const replied = frame.run.data[DASHBOARD_REPLY_DATA_KEY]
  return frame.run.source === DASHBOARD_SYSTEM_EVENTS.EMAIL_RECEIVED && typeof replied === 'string' && replied
    ? { [DASHBOARD_REPLY_HEADER]: replied, [DASHBOARD_REFERENCES_HEADER]: replied }
    : {}
}

const simulatedFor = (person: string, to: string): boolean =>
  sandboxOutcomeOf(person) !== null || sandboxOutcomeOf(to) !== null

export const sendStepEmail = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, automation, settings, run, step, person, now } = frame
  const { store, ports } = session
  if (!run.test && !insideWindow(settings.window, now, settings.timezone)) {
    return {
      move: DASHBOARD_STEP_MOVES.WAIT,
      outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
      detail: DASHBOARD_WINDOW_CLOSED,
      until: windowOpensAt(settings.window, now, settings.timezone),
    }
  }
  const marketing = honorsUnsubscribes(frame) && Boolean(person.contact) && !step.to
  if (marketing && person.contact?.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.SKIPPED,
      detail: '',
      status: DASHBOARD_RUN_STATUSES.EXITED,
      reason: DASHBOARD_RUN_REASONS.UNSUBSCRIBED,
    }
  }
  const template = step.template
    ? await publishedTemplateOf(store, run.workspaceId, step.template)
    : null
  if (step.template && !template) {
    return held(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.TEMPLATE, DASHBOARD_PROBLEM_TEMPLATE)
  }
  const live = template ? templateBodyOf(template.published ?? template) : null
  const source = stepEmailSource(step, live, template?.id ?? null)
  if (stepEmailBare(source)) {
    return held(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.TEMPLATE, DASHBOARD_PROBLEM_EMPTY_EMAIL)
  }
  const from = step.from || live?.from || ''
  const domain = await senderDomainOf(session, run.workspaceId, from)
  if (!domain) {
    return held(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.SENDER, DASHBOARD_PROBLEM_SENDER)
  }
  const link = await unsubscribeLinkOf(frame)
  const base = slotValuesOf(person, run, link)
  const values = {
    ...live?.defaults,
    ...base,
    ...Object.fromEntries(
      Object.entries(step.variables ?? {}).map(([name, value]) => [
        name,
        filledSlots(value, base, false),
      ]),
    ),
    [DASHBOARD_UNSUBSCRIBE_KEY]: link,
  }
  const to = step.to ? filledSlots(step.to, values, false) : run.email
  const simulated = simulatedFor(run.email, to)
  const counted = marketing ? DASHBOARD_LIMIT_IDS.MARKETING : DASHBOARD_LIMIT_IDS.TRANSACTIONAL
  const workspace = await workspaceNow(store, now, run.workspaceId)
  if (!simulated && workspace && emailRoomOf(workspace, counted) < 1) {
    return held(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT, DASHBOARD_PROBLEM_LIMIT)
  }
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
  const tries = failedTriesOf(run, step.id)
  const email: DashboardEmailRow = {
    id: ports.id(DASHBOARD_ID_PREFIXES.EMAIL),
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
    replyTo: step.replyTo
      ? filledSlots(step.replyTo, values, false)
      : live?.replyTo || workspace?.replyTo || null,
    templateId: rendered.templateId,
    automation: run.test
      ? null
      : { id: automation.id, runId: run.id, stepId: step.id, depth: run.depth },
    events: [
      { type: DASHBOARD_EMAIL_STATUSES.QUEUED, at: now, detail: DASHBOARD_EMAIL_QUEUED_DETAIL },
    ],
  }
  const { letter: sent, handed } = await handOver(
    store,
    ports,
    {
      email,
      files: [],
      dedupe: [run.id, step.id, ...(tries > 0 ? [tries] : [])].join(DASHBOARD_RUN_STEP_SEPARATOR),
      bulk: marketing,
      headers: {
        ...threadHeaders(frame),
        ...(link
          ? {
              [DASHBOARD_UNSUBSCRIBE_HEADER]: `<${link}>`,
              [DASHBOARD_UNSUBSCRIBE_POST_HEADER]: DASHBOARD_UNSUBSCRIBE_ONE_CLICK,
            }
          : {}),
      },
    },
    { opens: domain.openTracking, clicks: domain.clickTracking },
  )
  if (handed && !handed.accepted) {
    return handed.unreachable
      ? {
          move: DASHBOARD_STEP_MOVES.RETRY,
          outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
          detail: DASHBOARD_RETRY_LATER,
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
  await store.put(DASHBOARD_COLLECTIONS.EMAILS, {
    ...sent.email,
    status,
    providerId: handed?.providerId ?? null,
    events:
      status === email.status
        ? email.events
        : [...email.events, { type: status, at: now, detail: DASHBOARD_EMAIL_SENT_DETAIL }],
  })
  if (sent.email.mode !== DASHBOARD_MODES.TEST) {
    await countEmails(store, ports, run.workspaceId, counted, [{ id: email.id, count: 1 }])
    await countMetric(store, now, run.workspaceId, domain.name, { sent: 1 })
  }
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.SENT,
    detail: handed ? '' : DASHBOARD_NO_PROVIDER,
    to: step.next ?? null,
    emailId: email.id,
  }
}
