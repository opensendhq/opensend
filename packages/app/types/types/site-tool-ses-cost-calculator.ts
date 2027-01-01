import type {
  SesCountFields,
  SesLineIds,
  SesSwitchFields,
  SesWays,
} from '@/types/interfaces/site-tool-ses-cost-calculator'

export type SesWay = SesWays[keyof SesWays]

export type SesLineId = SesLineIds[keyof SesLineIds]

export type SesCountField = SesCountFields[keyof SesCountFields]

export type SesSwitchField = SesSwitchFields[keyof SesSwitchFields]

export type SesCounts = Record<SesCountField, number>

export type SesSwitches = Record<SesSwitchField, boolean>

export type SesCountTexts = Record<SesCountField, string>

export type SesUsage = SesCounts & SesSwitches
