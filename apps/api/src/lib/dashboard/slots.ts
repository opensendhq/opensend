import { DASHBOARD_HTML_ESCAPES, DASHBOARD_HTML_UNSAFE } from '#api/constants/dashboard-broadcasts'
import {
  DASHBOARD_DESIGN_UNSAFE_URL,
  DASHBOARD_DESIGN_URL_SCHEMES,
} from '#api/constants/dashboard-design'
import { DASHBOARD_SLOT, DASHBOARD_SLOT_ADDRESS } from '#api/constants/dashboard-emails'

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

const filledAddresses = (body: string, values: Record<string, string>): string =>
  body.replace(
    DASHBOARD_SLOT_ADDRESS,
    (whole: string, attribute: string, equals: string, quote: string, name: string) => {
      const value = values[name]
      if (value === undefined) return whole
      return `${attribute}${equals}${quote}${htmlSafe(addressOf(value))}${quote}`
    },
  )

export const filledSlots = (
  body: string,
  values: Record<string, string>,
  markup: boolean,
): string =>
  (markup ? filledAddresses(body, values) : body).replace(
    DASHBOARD_SLOT,
    (whole: string, name: string) => {
      const value = values[name]
      if (value === undefined) return whole
      return markup ? htmlSafe(value) : value
    },
  )
