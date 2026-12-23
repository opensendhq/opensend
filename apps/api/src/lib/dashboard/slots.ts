import { DASHBOARD_FILLED_MAX } from '#api/constants/dashboard'
import { DASHBOARD_HTML_ESCAPES, DASHBOARD_HTML_UNSAFE } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_DESIGN_UNSAFE_URL,
  DASHBOARD_DESIGN_URL_SCHEMES,
} from '#api/constants/dashboard-design'
import {
  DASHBOARD_FILLED_SUBJECT_MAX,
  DASHBOARD_LINE_BREAKS,
  DASHBOARD_SLOT,
  DASHBOARD_SLOT_MARKUP,
  DASHBOARD_SLOT_OPENING,
  DASHBOARD_SLOT_OPENING_HTML,
  dashboardFilledTooLong,
} from '#api/constants/dashboard-emails'
import { invalidBecause } from '#api/lib/dashboard/errors'

export const htmlSafe = (text: string): string =>
  text.replace(DASHBOARD_HTML_UNSAFE, (mark) => DASHBOARD_HTML_ESCAPES[mark] ?? mark)

export const slotsIn = (body: string): string[] => [
  ...new Set([...body.matchAll(DASHBOARD_SLOT)].flatMap((match) => (match[1] ? [match[1]] : []))),
]

const addressOf = (value: string): string => {
  try {
    const url = new URL(value.trim())
    return DASHBOARD_DESIGN_URL_SCHEMES.includes(url.protocol)
      ? url.toString()
      : DASHBOARD_DESIGN_UNSAFE_URL
  } catch {
    return DASHBOARD_DESIGN_UNSAFE_URL
  }
}

const valueIn = (values: Record<string, string>, name: string): string | undefined =>
  Object.hasOwn(values, name) ? values[name] : undefined

export const slotsWithoutValue = (
  names: readonly string[],
  values: Record<string, string>,
): string[] => names.filter((name) => valueIn(values, name) === undefined)

const markupOf = (value: string): string =>
  htmlSafe(value).replace(DASHBOARD_SLOT_OPENING, DASHBOARD_SLOT_OPENING_HTML)

export const filledSlots = (
  body: string,
  values: Record<string, string>,
  markup: boolean,
  most: number = DASHBOARD_FILLED_MAX,
): string => {
  let size = body.length
  const counted = (value: string): string => {
    size += value.length
    if (size > most) throw invalidBecause(dashboardFilledTooLong(most))
    return value
  }
  if (!markup) {
    return body.replace(DASHBOARD_SLOT, (whole: string, name: string) => {
      const value = valueIn(values, name)
      return value === undefined ? whole : counted(value)
    })
  }
  return body.replace(
    DASHBOARD_SLOT_MARKUP,
    (
      whole: string,
      attribute: string,
      equals: string,
      quote: string,
      address: string | undefined,
      name: string,
    ) => {
      const value = valueIn(values, address ?? name)
      if (value === undefined) return whole
      if (address === undefined) return counted(markupOf(value))
      return `${attribute}${equals}${quote}${counted(markupOf(addressOf(value)))}${quote}`
    },
  )
}

export const filledSubject = (subject: string, values: Record<string, string>): string =>
  filledSlots(subject, values, false)
    .replace(DASHBOARD_LINE_BREAKS, ' ')
    .trim()
    .slice(0, DASHBOARD_FILLED_SUBJECT_MAX)
