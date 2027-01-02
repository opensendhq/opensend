import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_ASK_DOCS_ADDRESS,
  DASHBOARD_ASK_DOCS_AWAY,
  DASHBOARD_ASK_DOCS_CUT_NOTE,
  DASHBOARD_ASK_DOCS_EXTENSION,
  DASHBOARD_ASK_DOCS_FENCE,
  DASHBOARD_ASK_DOCS_HEADING,
  DASHBOARD_ASK_DOCS_LINE,
  DASHBOARD_ASK_DOCS_LINE_BREAK,
  DASHBOARD_ASK_DOCS_MAX,
  DASHBOARD_ASK_DOCS_MS,
  DASHBOARD_ASK_DOCS_NO_PAGE,
  DASHBOARD_ASK_DOCS_NO_SECTION,
  DASHBOARD_ASK_DOCS_PATH,
  DASHBOARD_ASK_DOCS_SECTION_MAX,
  DASHBOARD_ASK_DOCS_SECTIONS_NOTE,
  DASHBOARD_ASK_DOCS_TYPES,
  dashboardAskDocsLine,
} from '#api/constants/dashboard-ask-docs'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import type {
  DashboardAskDocsPage,
  DashboardAskDocsParts,
} from '#api/types/interfaces/dashboard-ask'
import type { DashboardAskDocsRead } from '#api/types/types/dashboard-ask'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'
import { z } from 'zod'

const readInput = z.object({
  path: z.string().regex(DASHBOARD_ASK_DOCS_PATH),
  section: z.string().max(DASHBOARD_ASK_DOCS_SECTION_MAX).optional(),
})

export const siteDocs =
  (send: DashboardImageFetch): DashboardAskDocsRead =>
  async (path) => {
    const answer = await send(`${PRODUCT_SITE_URL}${path}`, {
      signal: AbortSignal.timeout(DASHBOARD_ASK_DOCS_MS),
    }).catch(() => null)
    if (!answer?.ok) return null
    const type = answer.headers.get('content-type') ?? ''
    if (!DASHBOARD_ASK_DOCS_TYPES.some((known) => type.startsWith(known))) return null
    return answer.text().catch(() => null)
  }

const guideOf = (line: string): DashboardAskDocsPage | null => {
  const [, title, address] = DASHBOARD_ASK_DOCS_LINE.exec(line) ?? []
  if (!title || !address || !address.startsWith(DASHBOARD_ASK_DOCS_ADDRESS)) return null
  const path = address.slice(PRODUCT_SITE_URL.length)
  const inside = path.slice(APP_PATHS.DOCS.length + 1)
  return inside.includes('/') ? null : { path, title }
}

export const docsPagesIn = (index: string): DashboardAskDocsPage[] =>
  index
    .split(DASHBOARD_ASK_DOCS_LINE_BREAK)
    .map(guideOf)
    .filter((page) => page !== null)

export const docsPartsOf = (markdown: string): DashboardAskDocsParts => {
  const parts: DashboardAskDocsParts = { start: [], sections: [] }
  let fenced = false
  for (const line of markdown.split(DASHBOARD_ASK_DOCS_LINE_BREAK)) {
    if (line.startsWith(DASHBOARD_ASK_DOCS_FENCE)) fenced = !fenced
    if (!fenced && line.startsWith(DASHBOARD_ASK_DOCS_HEADING)) {
      parts.sections.push({ title: line.slice(DASHBOARD_ASK_DOCS_HEADING.length).trim(), lines: [] })
    }
    ;(parts.sections.at(-1)?.lines ?? parts.start).push(line)
  }
  return parts
}

const joined = (lines: string[]): string => lines.join(DASHBOARD_ASK_DOCS_LINE_BREAK).trim()

const sectionIn = (parts: DashboardAskDocsParts, name: string) => {
  const wanted = name.trim().toLowerCase()
  return (
    parts.sections.find((section) => section.title.toLowerCase() === wanted) ??
    parts.sections.find((section) => section.title.toLowerCase().includes(wanted))
  )
}

export const docsShown = (markdown: string, section: string | undefined): unknown => {
  const parts = docsPartsOf(markdown)
  const sections = parts.sections.map((part) => part.title)
  if (section === undefined) {
    return markdown.length <= DASHBOARD_ASK_DOCS_MAX
      ? { text: markdown.trim() }
      : { text: joined(parts.start), sections, note: DASHBOARD_ASK_DOCS_SECTIONS_NOTE }
  }
  const found = sectionIn(parts, section)
  if (!found) return { error: DASHBOARD_ASK_DOCS_NO_SECTION, sections }
  const text = joined(found.lines)
  return text.length <= DASHBOARD_ASK_DOCS_MAX
    ? { text }
    : { text: text.slice(0, DASHBOARD_ASK_DOCS_MAX), note: DASHBOARD_ASK_DOCS_CUT_NOTE }
}

export const docsListed = async (docs: DashboardAskDocsRead): Promise<unknown> => {
  const index = await docs(APP_PATHS.LLMS)
  return index === null
    ? { error: DASHBOARD_ASK_DOCS_AWAY }
    : { pages: docsPagesIn(index).map((page) => dashboardAskDocsLine(page.path, page.title)) }
}

export const docsRead = async (docs: DashboardAskDocsRead, args: unknown): Promise<unknown> => {
  const asked = readInput.safeParse(args).data
  if (!asked) return { error: DASHBOARD_ASK_DOCS_NO_PAGE }
  const markdown = await docs(`${asked.path}${DASHBOARD_ASK_DOCS_EXTENSION}`)
  return markdown === null
    ? { error: DASHBOARD_ASK_DOCS_NO_PAGE }
    : docsShown(markdown, asked.section)
}
