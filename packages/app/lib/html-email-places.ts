import { HTML_EMAIL_PLACES_MOST, HTML_EMAIL_SPAN_MOST } from '@/constants/html-email'
import type { HtmlEmailPlace, HtmlSpan } from '@/types/interfaces/html-email'
import { htmlLineAt } from '@/lib/html-email-tokens'

export const htmlEmailPlaces = (starts: number[], spans: HtmlSpan[]): HtmlEmailPlace[] => {
  const places: HtmlEmailPlace[] = []
  for (const { from, to } of spans.toSorted((a, b) => a.from - b.from)) {
    if (places.length >= HTML_EMAIL_PLACES_MOST) break
    if (places.at(-1)?.from === from) continue
    const line = htmlLineAt(starts, from)
    places.push({
      from,
      to: Math.min(to, from + HTML_EMAIL_SPAN_MOST),
      line,
      column: from - (starts[line - 1] ?? 0) + 1,
    })
  }
  return places
}
