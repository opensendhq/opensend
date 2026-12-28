import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { DASHBOARD_ASK_TEMPERATURE } from '#api/constants/dashboard-ask'
import { DASHBOARD_ASK_FILE_TYPES } from '#api/constants/dashboard-ask-files'
import { DASHBOARD_AI_MODELS, DASHBOARD_AI_RETRIES } from '#api/constants/dashboard-automations'
import {
  DASHBOARD_WRITING_EMAIL_CHARS,
  DASHBOARD_WRITING_LINE_CHARS,
  DASHBOARD_WRITING_LIST_CHARS,
  DASHBOARD_WRITING_OUTCOMES,
  DASHBOARD_WRITING_THREAD_CHARS,
  DASHBOARD_WRITING_TIMEOUT_MS,
  dashboardWritingMore,
} from '#api/constants/dashboard-inbox-agent'
import { textWithoutSecrets } from '#api/lib/dashboard/ask-secrets'
import { countedWithin, refundedWithin } from '#api/lib/dashboard/auth-throttle'
import {
  cutText,
  itemsWithin,
  oneLine,
  plainBodyOf,
  textOfHtml,
  tidyLines,
  writtenIn,
} from '#api/lib/dashboard/mail-text'
import { isoOf } from '#api/lib/dashboard/page'
import { aiAdmits } from '#api/lib/dashboard/plan-usage'
import { threadRows } from '#api/lib/dashboard/thread-bodies'
import type {
  DashboardEmailRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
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
  { workspaceId, kind, tokens, system, data }: DashboardWritingQuestion,
): Promise<DashboardWritingAnswer> => {
  const { ANSWERED, FAILED, OFF, SPENT } = DASHBOARD_WRITING_OUTCOMES
  if (!ports.model) return { outcome: OFF, said: '' }
  const calls = await countedWithin(store, ports, kind, workspaceId, DASHBOARD_DAY_MS)
  if (!(await aiAdmits(store, ports.now(), workspaceId, calls))) {
    await refundedWithin(store, ports, kind, workspaceId, DASHBOARD_DAY_MS)
    return { outcome: SPENT, said: '' }
  }
  const { generateText } = await import('#api/lib/dashboard/ask-sdk')
  const abortSignal = AbortSignal.timeout(DASHBOARD_WRITING_TIMEOUT_MS)
  try {
    const { text } = await generateText({
      model: await ports.model(DASHBOARD_AI_MODELS.STANDARD),
      system,
      prompt: JSON.stringify(data),
      maxOutputTokens: tokens,
      temperature: DASHBOARD_ASK_TEMPERATURE,
      maxRetries: DASHBOARD_AI_RETRIES,
      abortSignal,
    })
    return text.trim() ? { outcome: ANSWERED, said: text } : { outcome: FAILED, said: '' }
  } catch {
    if (!abortSignal.aborted) {
      await refundedWithin(store, ports, kind, workspaceId, DASHBOARD_DAY_MS)
    }
    return { outcome: FAILED, said: '' }
  }
}

const lineShown = (text: string): string =>
  shownText(cutText(text, DASHBOARD_WRITING_LINE_CHARS))

const listShown = (items: readonly string[]): string[] => {
  const shown = itemsWithin(items, DASHBOARD_WRITING_LIST_CHARS)
  const left = items.length - shown.length
  return left > 0 ? [...shown, dashboardWritingMore(left)] : shown
}

const bodyShown = (
  body: Pick<DashboardEmailRow, 'text' | 'html'> | undefined,
  whole: boolean,
): string => {
  const { text = null, html = null } = body ?? {}
  const seen = html && oneLine(textOfHtml(html)) ? null : text
  return whole ? tidyLines(plainBodyOf(seen, html)) : writtenIn(seen, html)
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
    const oldest = index === newestFirst.length - 1
    const written = bodyShown(arrived.get(link.id) ?? sent.get(link.id), oldest)
    const text = shownText(cutText(written, Math.min(room, DASHBOARD_WRITING_EMAIL_CHARS)))
    room = Math.max(0, room - text.length)
    return {
      current: link.id === current.id,
      direction: link.direction,
      senderCheck: link.senderCheck,
      newcomer: link.newcomer,
      from: lineShown(link.from),
      to: listShown(link.to),
      cc: listShown(link.cc),
      date: isoOf(link.createdAt),
      subject: lineShown(link.subject),
      files: listShown(link.fileNames),
      text,
    }
  })
  return shown.toReversed()
}
