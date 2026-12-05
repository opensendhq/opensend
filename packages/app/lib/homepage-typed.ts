export const homepageTyped = (
  text: string,
  typed: number,
  caret: string,
  lines?: number,
): string => {
  const shown = text.slice(0, typed)
  const total = Math.max(text.split('\n').length, lines ?? 0)
  const missing = total - shown.split('\n').length
  return `${shown}${typed < text.length ? caret : ''}${'\n'.repeat(missing)}`
}
