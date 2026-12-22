import { CODE_LANGUAGES } from '#ui/constants/docs'
import { TERMINAL_JSON_LINE, TERMINAL_REQUEST_LINE } from '#ui/constants/ui'
import type { Language } from '#ui/types/types/docs'

export const terminalLanguage = (line: string): Language => {
  if (TERMINAL_REQUEST_LINE.test(line)) return CODE_LANGUAGES.HTTP
  return TERMINAL_JSON_LINE.test(line) ? CODE_LANGUAGES.JSON : CODE_LANGUAGES.TEXT
}
