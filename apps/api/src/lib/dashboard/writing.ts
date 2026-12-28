import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { DASHBOARD_ASK_TEMPERATURE } from '#api/constants/dashboard-ask'
import { DASHBOARD_ASK_FILE_TYPES } from '#api/constants/dashboard-ask-files'
import { DASHBOARD_AI_MODELS, DASHBOARD_AI_RETRIES } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_WRITING_EMAIL_CHARS,
  DASHBOARD_WRITING_OUTCOMES,
  DASHBOARD_WRITING_THREAD_CHARS,
  DASHBOARD_WRITING_TIMEOUT_MS,
} from '#api/constants/dashboard-inbox-agent'
import { textWithoutSecrets } from '#api/lib/dashboard/ask-secrets'
import { countedWithin, refundedWithin } from '#api/lib/dashboard/auth-throttle'
import { cutText, plainBodyOf, tidyLines, writtenIn } from '#api/lib/dashboard/mail-text'
import { isoOf } from '#api/lib/dashboard/page'
import { threadRows } from '#api/lib/dashboard/thread-bodies'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxEmailRow,
  DashboardShownEmail,
  DashboardWritingAnswer,
  DashboardWritingQuestion,
} from '#api/types/interfaces/dashboard-inboxes'

export const objectIn = (text: string): Record<string, unknown> | null => {
  const first = text.indexOf('{')
  const last = text.lastIndexOf('}')
  if (first < 0 || last < first) return null
  try {
    return JSON.parse(text.slice(first, last + 1)) as Record<string, unknown>
  } catch {
    return null
  }
}

export const shownText = (text: string): string =>
  textWithoutSecrets(text, DASHBOARD_ASK_FILE_TYPES.PLAIN).text

export const modelAsked = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { workspaceId, limit, tokens, system, data }: DashboardWritingQuestion,
): Promise<DashboardWritingAnswer> => {
  const { ANSWERED, FAILED, OFF, SPENT } = DASHBOARD_WRITING_OUTCOMES
  if (!ports.model) return { outcome: OFF, said: '' }
  const calls = await countedWithin(store, ports, limit.kind, workspaceId, DASHBOARD_DAY_MS)
  if (calls > limit.perDay) {
    await refundedWithin(store, ports, limit.kind, workspaceId, DASHBOARD_DAY_MS)
    return { outcome: SPENT, said: '' }
  }
  const { generateText } = await import('#api/lib/dashboard/ask-sdk')
  try {
    const { text } = await generateText({
      model: await ports.model(DASHBOARD_AI_MODELS.STANDARD),
      system,
      prompt: JSON.stringify(data),
      maxOutputTokens: tokens,
      temperature: DASHBOARD_ASK_TEMPERATURE,
      maxRetries: DASHBOARD_AI_RETRIES,
      abortSignal: AbortSignal.timeout(DASHBOARD_WRITING_TIMEOUT_MS),
    })
    return text.trim() ? { outcome: ANSWERED, said: text } : { outcome: FAILED, said: '' }
  } catch {
    return { outcome: FAILED, said: '' }
  }
}

export const threadShown = async (
  store: DashboardStore,
  current: DashboardInboxEmailRow,
  known: readonly DashboardInboxEmailRow[],
): Promise<DashboardShownEmail[]> => {
  const newestFirst = known.some(({ id }) => id === current.id) ? known : [...known, current]
  const { arrived, sent } = await threadRows(store, current.workspaceId, newestFirst)
  let room = DASHBOARD_WRITING_THREAD_CHARS
  const shown = newestFirst.map((link, index) => {
    const body = arrived.get(link.id) ?? sent.get(link.id)
    const oldest = index === newestFirst.length - 1
    const written = oldest
      ? tidyLines(plainBodyOf(body?.text ?? null, body?.html ?? null))
      : writtenIn(body?.text ?? null, body?.html ?? null)
    const text = shownText(cutText(written, Math.min(room, DASHBOARD_WRITING_EMAIL_CHARS)))
    room = Math.max(0, room - text.length)
    return {
      current: link.id === current.id,
      direction: link.direction,
      from: link.from,
      to: link.to,
      cc: link.cc,
      date: isoOf(link.createdAt),
      subject: shownText(link.subject),
      files: link.fileNames,
      text,
    }
  })
  return shown.toReversed()
}
