import {
  DASHBOARD_AI_MODELS,
  DASHBOARD_AI_ANSWER_MAX,
  DASHBOARD_AI_ANSWER_SHOWN,
  DASHBOARD_AI_DEFERRED,
  DASHBOARD_AI_FILLED_MAX,
  DASHBOARD_AI_FOLD,
  DASHBOARD_AI_QUOTES,
  DASHBOARD_AI_RETRIES,
  DASHBOARD_AI_RETRY_LATER,
  DASHBOARD_AI_THROTTLE_KIND,
  DASHBOARD_AI_TIMEOUT_MS,
  DASHBOARD_AI_TOKENS_MAX,
  DASHBOARD_AI_UNREACHED,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_PROBLEM_MODEL,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  dashboardAiChose,
  dashboardAiDaySpent,
  dashboardAiNoChoice,
  dashboardAiSaved,
  dashboardAiSystem,
  dashboardMissingVariables,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { DASHBOARD_ASK_TEMPERATURE } from '#api/constants/dashboard-ask'
import { DASHBOARD_MOST_AI_STEPS_PER_DAY } from '#api/constants/dashboard-plans'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { countedWithin, refundedWithin } from '#api/lib/dashboard/auth-throttle'
import { heldStep } from '#api/lib/dashboard/automation-send'
import { fallbacksOf } from '#api/lib/dashboard/automation-session'
import { aiWaitKeyOf, slotValuesOf } from '#api/lib/dashboard/automation-values'
import { isoOf } from '#api/lib/dashboard/page'
import { aiStepsAllowed } from '#api/lib/dashboard/plan-usage'
import { filledSlots, slotsIn, slotsWithoutValue } from '#api/lib/dashboard/slots'
import type {
  DashboardStepFrame,
  DashboardStepResult,
} from '#api/types/interfaces/dashboard-automations'

const wordsOf = (text: string): string[] =>
  text
    .toLowerCase()
    .split(DASHBOARD_AI_FOLD)
    .filter((word) => word !== '')

const holds = (said: string[], choice: string[]): boolean =>
  choice.length > 0 &&
  said.some(
    (word, at) =>
      word === choice[0] && choice.every((part, index) => said[at + index] === part),
  )

export const choiceOf = (answer: string, choices: readonly string[]): string | null => {
  const said = wordsOf(answer)
  const whole = said.join(' ')
  const exact = choices.filter((choice) => wordsOf(choice).join(' ') === whole)
  if (exact.length === 1) return exact[0] ?? null
  const found = choices.filter((choice) => holds(said, wordsOf(choice)))
  const widest = found.filter(
    (choice) =>
      !found.some((other) => other !== choice && holds(wordsOf(other), wordsOf(choice))),
  )
  return widest.length === 1 ? (widest[0] ?? null) : null
}

export const plainAnswer = (text: string): string =>
  text.trim().replace(DASHBOARD_AI_QUOTES, '').trim().slice(0, DASHBOARD_AI_ANSWER_MAX)

const failedWith = (detail: string, missing: boolean): DashboardStepResult => ({
  move: DASHBOARD_STEP_MOVES.END,
  outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
  detail,
  status: DASHBOARD_RUN_STATUSES.FAILED,
  reason: missing ? DASHBOARD_RUN_REASONS.MISSING_VARIABLE : DASHBOARD_RUN_REASONS.STEP_FAILED,
})

const nextDayOf = (now: number): number => (Math.floor(now / DASHBOARD_DAY_MS) + 1) * DASHBOARD_DAY_MS

export const askedModel = async (frame: DashboardStepFrame): Promise<DashboardStepResult> => {
  const { session, step, run, person, now } = frame
  const { store, ports } = session
  const model = ports.model
  if (!model) {
    return heldStep(frame, DASHBOARD_AUTOMATION_PAUSE_REASONS.MODEL, DASHBOARD_PROBLEM_MODEL)
  }
  if (!run.test && session.asks <= 0) {
    return {
      move: DASHBOARD_STEP_MOVES.WAIT,
      outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
      detail: DASHBOARD_AI_DEFERRED,
      until: now,
    }
  }
  const values = slotValuesOf(person, run, '', await fallbacksOf(session, run.workspaceId))
  const source = step.prompt ?? ''
  const missing = slotsWithoutValue(slotsIn(source), values)
  if (missing.length > 0) return failedWith(dashboardMissingVariables(missing.join(', ')), true)
  const prompt = filledSlots(source, values, false, DASHBOARD_AI_FILLED_MAX)
  const calls = await countedWithin(
    store,
    ports,
    DASHBOARD_AI_THROTTLE_KIND,
    run.workspaceId,
    DASHBOARD_DAY_MS,
  )
  const most = await aiStepsAllowed(store, now, run.workspaceId, calls)
  if (calls > most) {
    await refundedWithin(store, ports, DASHBOARD_AI_THROTTLE_KIND, run.workspaceId, DASHBOARD_DAY_MS)
    const until = nextDayOf(now)
    const roomier = most < DASHBOARD_MOST_AI_STEPS_PER_DAY
    const detail = dashboardAiDaySpent(most, isoOf(until), roomier)
    if (run.test) return failedWith(detail, false)
    return {
      move: DASHBOARD_STEP_MOVES.WAIT,
      outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
      detail,
      until,
      waitKey: aiWaitKeyOf(run.workspaceId),
    }
  }
  session.asks -= 1
  const choices = step.choices ?? []
  const { generateText } = await import('#api/lib/dashboard/ask-sdk')
  let said = ''
  try {
    const answer = await generateText({
      model: await model(step.model ?? DASHBOARD_AI_MODELS.STANDARD),
      system: dashboardAiSystem(PRODUCT_NAME, choices),
      prompt,
      maxOutputTokens: DASHBOARD_AI_TOKENS_MAX,
      temperature: DASHBOARD_ASK_TEMPERATURE,
      maxRetries: DASHBOARD_AI_RETRIES,
      abortSignal: AbortSignal.timeout(DASHBOARD_AI_TIMEOUT_MS),
    })
    said = answer.text
  } catch {
    return {
      move: DASHBOARD_STEP_MOVES.RETRY,
      outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
      detail: DASHBOARD_AI_RETRY_LATER,
      spent: DASHBOARD_AI_UNREACHED,
      reason: DASHBOARD_RUN_REASONS.STEP_FAILED,
    }
  }
  const name = step.save ?? ''
  const plain = plainAnswer(said)
  const chosen = choices.length > 0 ? choiceOf(plain, choices) : null
  const detail =
    choices.length === 0
      ? dashboardAiSaved(name)
      : chosen === null
        ? dashboardAiNoChoice(plain.slice(0, DASHBOARD_AI_ANSWER_SHOWN), name)
        : dashboardAiChose(chosen, name)
  return {
    move: DASHBOARD_STEP_MOVES.NEXT,
    outcome: DASHBOARD_STEP_OUTCOMES.DONE,
    detail,
    to: step.next ?? null,
    saved: { [name]: choices.length > 0 ? (chosen ?? '') : plain },
  }
}
