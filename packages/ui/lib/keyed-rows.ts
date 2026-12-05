import type { KeyedRow } from '#ui/types/interfaces/ui'

export const keyedRows = (rows: string[][]): KeyedRow[] => {
  const seen = new Map<string, number>()
  return rows.map((row) => {
    const base = row.join('|')
    const count = seen.get(base) ?? 0
    seen.set(base, count + 1)
    return { key: count ? `${base}#${count}` : base, row }
  })
}
