export const ANIMATED_NUMBER_MS: number = 450

export const ANIMATED_NUMBER_EASE_POWER: number = 3

export const NUMBER_IN_TEXT: RegExp = /\d+(?:,\d{3})*(?:\.\d+)?/g

export const NUMBER_LEAD: RegExp = /(?:^|[\s($€£])$/

export const NUMBER_TAIL: RegExp = /^(?:%|[KMBT]|[KMG]B)?(?:$|[\s)]|[.,;:!?](?:$|\s))/

export const NUMBER_MONTHS: string =
  'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?'

export const NUMBER_PERIODS: string = '(?:second|minute|hour|day|week|month|year)s?'

export const NUMBER_DATE_LEAD: RegExp = new RegExp(`\\b(?:${NUMBER_MONTHS}) $`)

export const NUMBER_TIME_TAIL: RegExp = new RegExp(`^ (?:${NUMBER_MONTHS}|${NUMBER_PERIODS})\\b`)

export const NUMBER_SCALE: RegExp = /^(?:([KMBT])|\s?([KMG]?B))(?![A-Za-z])/

export const NUMBER_SHORT_SCALES: Record<string, number> = {
  K: 1_000,
  M: 1_000_000,
  B: 1_000_000_000,
  T: 1_000_000_000_000,
}

export const NUMBER_BYTES_STEP: number = 1024

export const NUMBER_GROUPED_FROM: number = 1_000
