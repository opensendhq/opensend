import {
  DASHBOARD_CID_NAME_CHARACTER,
  DASHBOARD_CID_SCHEME,
  DASHBOARD_CONTENT_ID,
  DASHBOARD_CONTENT_ID_BRACKETS,
  DASHBOARD_CONTENT_ID_CHARACTER,
  DASHBOARD_CONTENT_ID_FILLER,
  DASHBOARD_CONTENT_ID_MAX,
  DASHBOARD_CONTENT_ID_PREFIX,
} from '#api/constants/dashboard-content-ids'
import { DASHBOARD_ATTACHMENTS_MAX } from '#api/constants/dashboard-emails'
import type { DashboardContentIds } from '#api/types/interfaces/dashboard-content-ids'

export const isContentId = (id: string): boolean =>
  id.length <= DASHBOARD_CONTENT_ID_MAX && DASHBOARD_CONTENT_ID.test(id)

export const givenContentIdOf = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const id = value
    .trim()
    .replace(DASHBOARD_CONTENT_ID_BRACKETS, '')
    .replace(DASHBOARD_CONTENT_ID_PREFIX, '')
    .trim()
  return id || undefined
}

export const repeatedContentIds = (ids: readonly (string | undefined)[]): Map<number, number> => {
  const firsts = new Map<string, number>()
  const repeats = new Map<number, number>()
  ids.forEach((id, index) => {
    if (id === undefined) return
    const first = firsts.get(id.toLowerCase())
    if (first === undefined) firsts.set(id.toLowerCase(), index)
    else repeats.set(index, first)
  })
  return repeats
}

const encodedForms = (id: string): string[] => {
  try {
    return [encodeURI(id), encodeURIComponent(id)]
  } catch {
    return []
  }
}

const formsOf = (id: string): string[] => [...new Set([id, ...encodedForms(id)])]

const endsTheName = (piece: string): boolean =>
  !DASHBOARD_CID_NAME_CHARACTER.test(piece.charAt(0))

export const htmlNamesContentId = (html: string, id: string): boolean =>
  formsOf(id).some((form) =>
    html.split(`${DASHBOARD_CID_SCHEME}${form}`).slice(1).some(endsTheName),
  )

const withCidMoved = (html: string, token: string, moved: string): string => {
  const [first = '', ...rest] = html.split(token)
  return rest.reduce(
    (output, piece) => `${output}${endsTheName(piece) ? moved : token}${piece}`,
    first,
  )
}

const withReferencesMoved = (html: string, from: string, to: string): string =>
  formsOf(from).reduce(
    (body, form) =>
      withCidMoved(body, `${DASHBOARD_CID_SCHEME}${form}`, `${DASHBOARD_CID_SCHEME}${to}`),
    html,
  )

const contentIdFrom = (id: string, taken: ReadonlySet<string>): string => {
  const base = [...id]
    .map((character) =>
      DASHBOARD_CONTENT_ID_CHARACTER.test(character) ? character : DASHBOARD_CONTENT_ID_FILLER,
    )
    .join('')
    .slice(0, DASHBOARD_CONTENT_ID_MAX)
  let candidate = base
  for (let attempt = 1; !candidate || taken.has(candidate.toLowerCase()); attempt += 1) {
    const suffix = `${DASHBOARD_CONTENT_ID_FILLER}${attempt}`
    candidate = `${base.slice(0, DASHBOARD_CONTENT_ID_MAX - suffix.length)}${suffix}`
  }
  return candidate
}

export const lenientContentIds = (
  html: string | undefined,
  given: readonly (string | undefined)[],
): DashboardContentIds => {
  if (given.length > DASHBOARD_ATTACHMENTS_MAX) {
    return { html, ids: given.map(() => undefined) }
  }
  const repeats = repeatedContentIds(given)
  const taken = new Set(
    given.flatMap((id) => (id !== undefined && isContentId(id) ? [id.toLowerCase()] : [])),
  )
  let body = html
  const ids = given.map((id, index) => {
    if (id === undefined || repeats.has(index)) return undefined
    if (isContentId(id)) return id
    const valid = contentIdFrom(id, taken)
    taken.add(valid.toLowerCase())
    if (body !== undefined) body = withReferencesMoved(body, id, valid)
    return valid
  })
  return { html: body, ids }
}
