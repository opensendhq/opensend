import {
  DASHBOARD_DESIGN_EMPHASIS_ENOUGH,
  DASHBOARD_DESIGN_EMPHASIS_MARK,
  DASHBOARD_DESIGN_EMPHASIS_MARKS_MAX,
  DASHBOARD_DESIGN_EMPHASIS_OPENING,
  DASHBOARD_DESIGN_EMPHASIS_READ_MAX,
} from '#api/constants/dashboard-design'

const holdsFewMarks = (markdown: string): boolean =>
  (markdown.match(DASHBOARD_DESIGN_EMPHASIS_MARK)?.length ?? 0) <= DASHBOARD_DESIGN_EMPHASIS_MARKS_MAX

export const loadEmphasisBound = async (): Promise<(markdown: string) => string> => {
  const { Marked } = await import('marked')
  let read = 0
  const parser = new Marked({
    tokenizer: {
      emStrong: (source: string) => {
        if (!DASHBOARD_DESIGN_EMPHASIS_OPENING.test(source)) return false
        read += source.length
        if (read <= DASHBOARD_DESIGN_EMPHASIS_READ_MAX) return false
        throw new Error(DASHBOARD_DESIGN_EMPHASIS_ENOUGH)
      },
    },
  })
  const readsTooMuch = (markdown: string): boolean => {
    read = 0
    try {
      parser.parse(markdown)
    } catch {
      return read > DASHBOARD_DESIGN_EMPHASIS_READ_MAX
    }
    return false
  }
  return (markdown) =>
    holdsFewMarks(markdown) || !readsTooMuch(markdown)
      ? markdown
      : markdown.replace(DASHBOARD_DESIGN_EMPHASIS_MARK, '\\$&')
}
