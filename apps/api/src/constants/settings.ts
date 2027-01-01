import type {
  TimeFormats,
  DateFormats,
  WeekStarts,
  ColorThemes,
} from '#api/types/interfaces/settings'

export const TIME_FORMATS: TimeFormats = {
  H12: '12h',
  H24: '24h',
}

export const DATE_FORMATS: DateFormats = {
  DMY: 'dmy',
  MDY: 'mdy',
  YMD: 'ymd',
}

export const WEEK_STARTS: WeekStarts = {
  MONDAY: 'monday',
  SUNDAY: 'sunday',
}

export const COLOR_THEMES: ColorThemes = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
}

export const COLOR_THEME_PARAM: string = 'theme'
