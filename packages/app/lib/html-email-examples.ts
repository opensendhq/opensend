import {
  HTML_EXAMPLE_LONG_END,
  HTML_EXAMPLE_LONG_ROW,
  HTML_EXAMPLE_LONG_ROWS,
  HTML_EXAMPLE_LONG_START,
  HTML_EXAMPLE_NUMBER,
} from '@/constants/html-email-examples'

export const htmlExampleLong = (): string => {
  const rows = Array.from({ length: HTML_EXAMPLE_LONG_ROWS }, (_row, index) =>
    HTML_EXAMPLE_LONG_ROW.replaceAll(HTML_EXAMPLE_NUMBER, String(index + 1)),
  )
  return [HTML_EXAMPLE_LONG_START, ...rows, HTML_EXAMPLE_LONG_END].join('')
}
