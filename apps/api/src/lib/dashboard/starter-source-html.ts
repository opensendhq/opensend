import {
  DASHBOARD_STARTER_SOURCE_CSS_CLOSING,
  DASHBOARD_STARTER_SOURCE_CSS_OPENING,
  DASHBOARD_STARTER_SOURCE_CSS_PIECES,
  DASHBOARD_STARTER_SOURCE_HTML_APOSTROPHE,
  DASHBOARD_STARTER_SOURCE_HTML_CLOSED_TOGETHER,
  DASHBOARD_STARTER_SOURCE_HTML_CLOSING,
  DASHBOARD_STARTER_SOURCE_HTML_HIDDEN,
  DASHBOARD_STARTER_SOURCE_HTML_HIDDEN_NAMES,
  DASHBOARD_STARTER_SOURCE_HTML_INLINE,
  DASHBOARD_STARTER_SOURCE_HTML_OPENED_TOGETHER,
  DASHBOARD_STARTER_SOURCE_HTML_STYLE,
  DASHBOARD_STARTER_SOURCE_HTML_STYLE_CLOSE,
  DASHBOARD_STARTER_SOURCE_HTML_STYLE_OPEN,
  DASHBOARD_STARTER_SOURCE_HTML_TAG,
  DASHBOARD_STARTER_SOURCE_HTML_UNITS,
  DASHBOARD_STARTER_SOURCE_HTML_VOID,
  DASHBOARD_STARTER_SOURCE_INDENT,
} from '#api/constants/dashboard-starter-source'

const indented = (line: string, depth: number): string =>
  `${DASHBOARD_STARTER_SOURCE_INDENT.repeat(depth)}${line}`

const readable = (html: string): string =>
  html
    .replace(DASHBOARD_STARTER_SOURCE_HTML_APOSTROPHE, "'")
    .replace(
      DASHBOARD_STARTER_SOURCE_HTML_HIDDEN,
      (mark) => DASHBOARD_STARTER_SOURCE_HTML_HIDDEN_NAMES[mark] ?? mark,
    )

export const starterSourceCss = (css: string): string[] => {
  const lines: string[] = []
  let depth = 0
  for (const piece of css.split(DASHBOARD_STARTER_SOURCE_CSS_PIECES)) {
    if (piece === DASHBOARD_STARTER_SOURCE_CSS_CLOSING) depth -= 1
    lines.push(indented(piece, depth))
    if (piece.endsWith(DASHBOARD_STARTER_SOURCE_CSS_OPENING)) depth += 1
  }
  return lines
}

export const starterSourceHtml = (html: string): string => {
  const lines: string[] = []
  let depth = 0
  let words = ''

  const flush = (): void => {
    if (words !== '') lines.push(indented(words, depth))
    words = ''
  }

  const beside = (unit: string): void => {
    lines.push(`${lines.pop() ?? ''}${unit}`)
  }

  for (const unit of readable(html).match(DASHBOARD_STARTER_SOURCE_HTML_UNITS) ?? []) {
    const tag = DASHBOARD_STARTER_SOURCE_HTML_TAG.exec(unit)?.[1]?.toLowerCase()
    if (tag === undefined || DASHBOARD_STARTER_SOURCE_HTML_INLINE.includes(tag)) {
      words += unit
      continue
    }
    flush()
    if (tag === DASHBOARD_STARTER_SOURCE_HTML_STYLE) {
      const css = unit.slice(
        DASHBOARD_STARTER_SOURCE_HTML_STYLE_OPEN.length,
        -DASHBOARD_STARTER_SOURCE_HTML_STYLE_CLOSE.length,
      )
      lines.push(
        indented(DASHBOARD_STARTER_SOURCE_HTML_STYLE_OPEN, depth),
        ...starterSourceCss(css).map((line) => indented(line, depth + 1)),
        indented(DASHBOARD_STARTER_SOURCE_HTML_STYLE_CLOSE, depth),
      )
    } else if (DASHBOARD_STARTER_SOURCE_HTML_VOID.includes(tag)) {
      lines.push(indented(unit, depth))
    } else if (unit.startsWith(DASHBOARD_STARTER_SOURCE_HTML_CLOSING)) {
      if (DASHBOARD_STARTER_SOURCE_HTML_CLOSED_TOGETHER.includes(tag)) {
        beside(unit)
      } else {
        depth -= 1
        lines.push(indented(unit, depth))
      }
    } else if (DASHBOARD_STARTER_SOURCE_HTML_OPENED_TOGETHER.includes(tag)) {
      beside(unit)
    } else {
      lines.push(indented(unit, depth))
      depth += 1
    }
  }
  flush()
  return lines.join('\n')
}
