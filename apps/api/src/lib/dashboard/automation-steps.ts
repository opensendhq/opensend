import {
  DASHBOARD_ALREADY_MEMBER,
  DASHBOARD_AUDIENCE_DATA_KEY,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_BRANCH_NONE,
  DASHBOARD_CHAINED_ENOUGH,
  DASHBOARD_CONTACTS_FULL,
  DASHBOARD_DATE_FAR,
  DASHBOARD_DATE_PASSED,
  DASHBOARD_EVENT_ARRIVED,
  DASHBOARD_EVENT_DATA_LARGE,
  DASHBOARD_EVENT_DATA_MAX_BYTES,
  DASHBOARD_EVENT_TIMED_OUT,
  DASHBOARD_HASH_BASIS,
  DASHBOARD_HASH_PRIME,
  DASHBOARD_NOT_MEMBER,
  DASHBOARD_NO_CONTACT,
  DASHBOARD_PERCENT,
  DASHBOARD_PROBLEM_AUDIENCE,
  DASHBOARD_PROBLEM_WEBHOOK,
  DASHBOARD_PROPERTY_VALUE_MAX,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_RUN_STEP_SEPARATOR,
  DASHBOARD_SIDE_EFFECT_STEPS,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_TEST_LOOP,
  DASHBOARD_TEST_SKIPPED,
  DASHBOARD_WAIT_STEPS,
  dashboardBranchTaken,
  dashboardEventId,
  dashboardHookEventId,
  dashboardLoopAgain,
  dashboardLoopDone,
  dashboardNoDate,
  dashboardPropertyCut,
  dashboardShareTaken,
  dashboardWaitDetail,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
} from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_NO_FALLBACKS } from '#api/constants/dashboard-email-topics'
import { askedModel } from '#api/lib/dashboard/automation-ai'
import { chainCounted, chainRoomOf } from '#api/lib/dashboard/automation-chains'
import { stepTitleOf } from '#api/lib/dashboard/automation-flow'
import { sendStepEmail } from '#api/lib/dashboard/automation-send'
import { fallbacksOf } from '#api/lib/dashboard/automation-session'
import { isInvalidInput } from '#api/lib/dashboard/errors'
import { eventDataFit } from '#api/lib/dashboard/event-rows'
import {
  dateMomentOf,
  durationMs,
  nextClockTime,
  personZoneOf,
} from '#api/lib/dashboard/automation-time'
import {
  conditionsHold,
  passKeyOf,
  slotValuesOf,
  waitKeyOf,
} from '#api/lib/dashboard/automation-values'
import {
  changeContact,
  contactByEmail,
  contactIdOf,
  contactIn,
  contactRoomOf,
  contactSignal,
  contactSignalsOf,
  dropContact,
  joinAudience,
  leaveAudience,
  placeContact,
} from '#api/lib/dashboard/contact-rows'
import {
  DASHBOARD_CONTACT_AUDIENCES_MAX,
  DASHBOARD_CONTACT_AUDIENCES_MESSAGE,
} from '#api/constants/dashboard-people'
import { tellerFrom } from '#api/lib/dashboard/teller'
import { propertiesFitted, propertiesOf } from '#api/lib/dashboard/properties'
import { isoOf } from '#api/lib/dashboard/page'
import { filledSlots } from '#api/lib/dashboard/slots'
import { deliverTo } from '#api/lib/dashboard/webhook-delivery'
import type {
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardAutomationPauseReason,
  DashboardStepOutcome,
} from '#api/types/types/dashboard-automations'

const onward = (
  frame: DashboardStepFrame,
  outcome: DashboardStepOutcome,
  detail: string,
): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.NEXT,
  outcome,
  detail,
  to: frame.step.next ?? null,
})

const branched = (frame: DashboardStepFrame, yes: boolean, detail: string): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.NEXT,
  outcome: yes ? DASHBOARD_STEP_OUTCOMES.YES : DASHBOARD_STEP_OUTCOMES.NO,
  detail,
  to: (yes ? frame.step.yes : frame.step.no) ?? null,
})

const waiting = (until: number, waitKey: string | null): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.WAIT,
  outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
  detail: dashboardWaitDetail(isoOf(until)),
  until,
  waitKey,
})

const stopped = (
  reason: DashboardAutomationPauseReason,
  detail: string,
): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.HOLD,
  outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
  detail,
  pause: reason,
})

const failed = (detail: string): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.END,
  outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
  detail,
  status: DASHBOARD_RUN_STATUSES.FAILED,
  reason: DASHBOARD_RUN_REASONS.STEP_FAILED,
})

const shareOf = (text: string): number => {
  let hash = DASHBOARD_HASH_BASIS
  for (const mark of text) hash = Math.imul(hash ^ (mark.codePointAt(0) ?? 0), DASHBOARD_HASH_PRIME)
  return (hash >>> 0) % DASHBOARD_PERCENT
}

const sharedOut = (frame: DashboardStepFrame, roll: number): DashboardStepResult => {
  const shares = frame.step.shares ?? []
  let floor = 0
  const landed =
    shares.find((share) => {
      floor += share.percent
      return roll < floor
    }) ?? shares.at(-1)
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.YES,
    detail: landed ? dashboardShareTaken(landed.name) : '',
    to: landed?.to ?? null,
  }
}

const loopStep = (frame: DashboardStepFrame): DashboardStepResult => {
  const { step, run } = frame
  const times = step.times ?? 0
  if (run.test) {
    return {
      move: DASHBOARD_STEP_MOVES.NEXT,
      outcome: DASHBOARD_STEP_OUTCOMES.NO,
      detail: DASHBOARD_TEST_LOOP,
      to: step.next ?? null,
    }
  }
  const passes = run.loops?.[step.id] ?? 0
  if (passes < times && step.back) {
    return {
      move: DASHBOARD_STEP_MOVES.NEXT,
      outcome: DASHBOARD_STEP_OUTCOMES.YES,
      detail: dashboardLoopAgain(passes + 1, times),
      to: step.back,
      loops: { ...run.loops, [step.id]: passes + 1 },
    }
  }
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.NO,
    detail: dashboardLoopDone(times),
    to: step.next ?? null,
    loops: Object.fromEntries(
      Object.entries(run.loops ?? {}).filter(([id]) => id !== step.id),
    ),
  }
}

const dateWait = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, run, settings, person, now } = frame
  const source = step.date ?? ''
  const fallbacks = await fallbacksOf(session, run.workspaceId)
  const moment = dateMomentOf(
    filledSlots(source, slotValuesOf(person, run, '', fallbacks), false),
    step.time,
    personZoneOf(settings, person, run),
  )
  if (moment === null) {
    return {
      move: DASHBOARD_STEP_MOVES.END,
      outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
      detail: dashboardNoDate(source),
      status: DASHBOARD_RUN_STATUSES.FAILED,
      reason: DASHBOARD_RUN_REASONS.MISSING_VARIABLE,
    }
  }
  const shift =
    step.amount !== undefined && step.unit !== undefined ? durationMs(step.amount, step.unit) : 0
  const until = moment + (step.before ? -shift : shift)
  if (until <= now) return onward(frame, DASHBOARD_STEP_OUTCOMES.WAITED, DASHBOARD_DATE_PASSED)
  if (until - now > DASHBOARD_AUTOMATION_WAIT_MAX_MS) return failed(DASHBOARD_DATE_FAR)
  return waiting(until, null)
}

const waitStep = async (
  frame: DashboardStepFrame,
  resumed: boolean,
): Promise<DashboardStepResult> => {
  const { step, run, settings, person, now } = frame
  const eventful = step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT
  if (run.test) {
    return eventful
      ? branched(frame, false, DASHBOARD_TEST_SKIPPED)
      : onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_TEST_SKIPPED)
  }
  if (resumed) {
    if (!eventful) return onward(frame, DASHBOARD_STEP_OUTCOMES.WAITED, '')
    return branched(
      frame,
      run.matched,
      run.matched ? DASHBOARD_EVENT_ARRIVED : DASHBOARD_EVENT_TIMED_OUT,
    )
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL && step.date) return dateWait(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL) {
    return waiting(
      nextClockTime(now, personZoneOf(settings, person, run), step.time ?? '', step.days ?? []),
      null,
    )
  }
  const length =
    step.amount !== undefined && step.unit !== undefined
      ? durationMs(step.amount, step.unit)
      : DASHBOARD_AUTOMATION_WAIT_MAX_MS
  return waiting(
    now + length,
    eventful ? waitKeyOf(run.workspaceId, run.email, step.event ?? '') : null,
  )
}

const nameThatFits = (name: string): string => name.trim().slice(0, DASHBOARD_NAME_MAX)

const nameFrom = (
  source: string | undefined,
  values: Record<string, string>,
): string | undefined =>
  source === undefined ? undefined : nameThatFits(filledSlots(source, values, false))

const updateContact = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, person, run, now } = frame
  if (!person.contact) return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_NO_CONTACT)
  const values = slotValuesOf(person, run, '', await fallbacksOf(session, run.workspaceId))
  const cut: string[] = []
  const properties = Object.fromEntries(
    Object.entries(step.properties ?? {}).map(([name, value]) => {
      if (typeof value !== 'string') return [name, value]
      const filled = filledSlots(value, values, false)
      if (filled.length > DASHBOARD_PROPERTY_VALUE_MAX) cut.push(name)
      return [name, filled.slice(0, DASHBOARD_PROPERTY_VALUE_MAX)]
    }),
  )
  const fitted = propertiesFitted(
    await propertiesOf(session.store, run.workspaceId),
    properties,
  )
  if (fitted.problem) return failed(fitted.problem)
  const revision = await changeContact(
    session.store,
    now,
    person.contact,
    {
      firstName: nameFrom(step.firstName, values),
      lastName: nameFrom(step.lastName, values),
      status: step.subscription,
      properties: fitted.values,
    },
    tellerFrom(session.store, session.ports),
  )
  if (!revision) return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_NO_CONTACT)
  return {
    ...onward(
      frame,
      DASHBOARD_STEP_OUTCOMES.DONE,
      cut.length > 0 ? dashboardPropertyCut(cut.join(', ')) : '',
    ),
    signals: contactSignalsOf(revision.before, revision.after, run.depth + 1),
  }
}

const deleteContact = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, person, now } = frame
  if (!person.contact) return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_NO_CONTACT)
  await dropContact(session.store, now, person.contact, tellerFrom(session.store, session.ports))
  return { ...onward(frame, DASHBOARD_STEP_OUTCOMES.DONE, ''), contactId: null }
}

const addToAudience = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, person, run, now } = frame
  const { store } = session
  const audienceId = step.audienceId ?? ''
  const audience = await store.get(DASHBOARD_COLLECTIONS.AUDIENCES, run.workspaceId, audienceId)
  if (!audience) {
    return stopped(DASHBOARD_AUTOMATION_PAUSE_REASONS.AUDIENCE, DASHBOARD_PROBLEM_AUDIENCE)
  }
  const held = person.contact ?? (await contactByEmail(store, run.workspaceId, run.email))
  if (held?.audienceIds.includes(audienceId)) {
    return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_ALREADY_MEMBER)
  }
  if (held && held.audienceIds.length >= DASHBOARD_CONTACT_AUDIENCES_MAX) {
    return failed(DASHBOARD_CONTACT_AUDIENCES_MESSAGE)
  }
  const room = held ? null : await contactRoomOf(store, run.workspaceId)
  if (room && !room.left) return failed(DASHBOARD_CONTACTS_FULL)
  const values = slotValuesOf(person, run, '', DASHBOARD_NO_FALLBACKS)
  const teller = tellerFrom(store, session.ports)
  const placed = held
    ? { row: await joinAudience(store, now, held, audienceId, teller), full: false }
    : await placeContact(
        store,
        {
          id: await contactIdOf(run.workspaceId, run.email),
          workspaceId: run.workspaceId,
          createdAt: now,
          updatedAt: now,
          email: run.email,
          firstName: nameThatFits(values[DASHBOARD_FIRST_NAME_KEY] ?? ''),
          lastName: nameThatFits(values[DASHBOARD_LAST_NAME_KEY] ?? ''),
          status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
          unsubscribedAt: null,
          properties: {},
          audienceIds: [audienceId],
          topics: {},
        },
        teller,
        room?.limit,
      )
  if (placed.full) return failed(DASHBOARD_CONTACTS_FULL)
  const made = placed.row
  if (!made) {
    return onward(
      frame,
      DASHBOARD_STEP_OUTCOMES.SKIPPED,
      held ? DASHBOARD_NO_CONTACT : DASHBOARD_ALREADY_MEMBER,
    )
  }
  const joined = contactSignal(
    made,
    DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED,
    audienceId,
    { [DASHBOARD_AUDIENCE_DATA_KEY]: audienceId },
    run.depth + 1,
  )
  return {
    ...onward(frame, DASHBOARD_STEP_OUTCOMES.DONE, ''),
    ...(run.contactId === null ? { contactId: made.id } : {}),
    signals: held
      ? [joined]
      : [
          contactSignal(made, DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED, null, {}, run.depth + 1),
          joined,
        ],
  }
}

const removeFromAudience = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, run, now } = frame
  const audienceId = step.audienceId ?? ''
  const member = await contactIn(session.store, run.workspaceId, audienceId, run.email)
  if (!member) return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_NOT_MEMBER)
  const saved = await leaveAudience(
    session.store,
    now,
    member,
    audienceId,
    tellerFrom(session.store, session.ports),
  )
  if (!saved) return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_NOT_MEMBER)
  return {
    ...onward(frame, DASHBOARD_STEP_OUTCOMES.DONE, ''),
    signals: [
      contactSignal(
        saved,
        DASHBOARD_SYSTEM_EVENTS.CONTACT_LEFT,
        audienceId,
        { [DASHBOARD_AUDIENCE_DATA_KEY]: audienceId },
        run.depth + 1,
      ),
    ],
  }
}

const callWebhook = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, automation, step, run, person } = frame
  const { store, ports } = session
  const hook = await store.get(DASHBOARD_COLLECTIONS.WEBHOOKS, run.workspaceId, step.webhookId ?? '')
  if (!hook || hook.status !== DASHBOARD_WEBHOOK_STATUSES.ENABLED) {
    return stopped(DASHBOARD_AUTOMATION_PAUSE_REASONS.WEBHOOK, DASHBOARD_PROBLEM_WEBHOOK)
  }
  await deliverTo(
    store,
    ports,
    hook,
    DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_STEP,
    dashboardHookEventId(run.id, passKeyOf(run, step.id)),
    {
      automationId: automation.id,
      automation: automation.name,
      runId: run.id,
      stepId: step.id,
      step: stepTitleOf(step),
      email: run.email,
      contactId: person.contact?.id ?? null,
      source: run.source,
      data: run.data,
    },
  )
  return onward(frame, DASHBOARD_STEP_OUTCOMES.DONE, '')
}

const sendEvent = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, person, run } = frame
  const { store, ports } = session
  const name = step.event ?? ''
  const values = slotValuesOf(person, run, '', await fallbacksOf(session, run.workspaceId))
  const known = await session.store.get(
    DASHBOARD_COLLECTIONS.EVENTS,
    run.workspaceId,
    dashboardEventId(name),
  )
  const data = eventDataFit(
    Object.fromEntries(
      Object.entries(step.data ?? {}).map(([field, value]) => [
        field,
        typeof value === 'string' ? filledSlots(value, values, false) : value,
      ]),
    ),
    known?.schema ?? null,
  )
  if (typeof data === 'string') return failed(data)
  if (JSON.stringify(data).length > DASHBOARD_EVENT_DATA_MAX_BYTES) {
    return failed(DASHBOARD_EVENT_DATA_LARGE)
  }
  if ((await chainRoomOf(store, ports, run.workspaceId, run.email)) <= 0) {
    return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_CHAINED_ENOUGH)
  }
  await chainCounted(store, ports, run.workspaceId, run.email, 1)
  return {
    ...onward(frame, DASHBOARD_STEP_OUTCOMES.DONE, ''),
    signals: [
      {
        workspaceId: run.workspaceId,
        name,
        email: run.email,
        contactId: person.contact?.id ?? null,
        audienceId: null,
        data,
        depth: run.depth + 1,
        logged: true,
      },
    ],
  }
}

const workOf = async (
  frame: DashboardStepFrame,
  resumed: boolean,
): Promise<DashboardStepResult> => {
  const { session, step, run, person, now } = frame
  if (DASHBOARD_WAIT_STEPS.includes(step.kind)) return waitStep(frame, resumed)
  if (run.test && DASHBOARD_SIDE_EFFECT_STEPS.includes(step.kind)) {
    return onward(frame, DASHBOARD_STEP_OUTCOMES.SKIPPED, DASHBOARD_TEST_SKIPPED)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) return sendStepEmail(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION) {
    const held = await conditionsHold(
      session.store,
      step.conditions ?? [],
      step.match,
      run,
      person,
      run.data,
      now,
    )
    return branched(frame, held, '')
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH) {
    for (const branch of step.branches ?? []) {
      const held = await conditionsHold(
        session.store,
        branch.conditions ?? [],
        branch.match,
        run,
        person,
        run.data,
        now,
      )
      if (held) {
        return {
          move: DASHBOARD_STEP_MOVES.NEXT,
          outcome: DASHBOARD_STEP_OUTCOMES.YES,
          detail: dashboardBranchTaken(branch.name),
          to: branch.to ?? null,
        }
      }
    }
    return {
      move: DASHBOARD_STEP_MOVES.NEXT,
      outcome: DASHBOARD_STEP_OUTCOMES.NO,
      detail: DASHBOARD_BRANCH_NONE,
      to: step.no ?? null,
    }
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT) {
    const share = shareOf([run.id, step.id].join(DASHBOARD_RUN_STEP_SEPARATOR))
    return step.shares ? sharedOut(frame, share) : branched(frame, share < (step.percent ?? 0), '')
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.LOOP) return loopStep(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI) return askedModel(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT) return updateContact(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT) return deleteContact(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE) return addToAudience(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE) {
    return removeFromAudience(frame)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK) return callWebhook(frame)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT) return sendEvent(frame)
  return {
    move: DASHBOARD_STEP_MOVES.END,
    outcome: DASHBOARD_STEP_OUTCOMES.DONE,
    detail: '',
    status: DASHBOARD_RUN_STATUSES.EXITED,
    reason: DASHBOARD_RUN_REASONS.EXIT_STEP,
  }
}

export const stepResult = async (
  frame: DashboardStepFrame,
  resumed: boolean,
): Promise<DashboardStepResult> => {
  try {
    return await workOf(frame, resumed)
  } catch (cause) {
    if (isInvalidInput(cause)) return failed(cause.message)
    throw cause
  }
}
