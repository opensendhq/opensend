import { DASHBOARD_KEPT_ROW_MS, DASHBOARD_KEPT_ROWS_MAX } from '#api/constants/dashboard-trips'
import type {
  DashboardKeptAsk,
  DashboardKeptRow,
  DashboardKeptRows,
} from '#api/types/interfaces/dashboard-trips'

export const keptRows = (now: () => number = Date.now): DashboardKeptRows => {
  const rows = new Map<string, DashboardKeptRow>()
  let clock = 0
  let floor = 0

  const placed = (id: string, row: DashboardKeptRow): void => {
    rows.delete(id)
    rows.set(id, row)
    if (rows.size <= DASHBOARD_KEPT_ROWS_MAX) return
    for (const [oldest, { turn }] of rows) {
      rows.delete(oldest)
      floor = Math.max(floor, turn)
      return
    }
  }

  const moved = (id: string): number => {
    clock += 1
    placed(id, { turn: clock, text: null, at: 0 })
    return clock
  }

  const keep = (id: string, text: string, asked: DashboardKeptAsk): void => {
    const known = rows.get(id)
    if (asked.turn < Math.max(known?.turn ?? floor, floor)) return
    if (known && known.text !== null && asked.at < known.at) return
    placed(id, { turn: asked.turn, text, at: asked.at })
  }

  return {
    text: (id) => {
      const row = rows.get(id)
      return row && now() < row.at + DASHBOARD_KEPT_ROW_MS ? row.text : null
    },
    asked: () => ({ turn: clock, at: now() }),
    keep,
    writing: (id) => {
      const at = now()
      return { turn: moved(id), at }
    },
    wrote: (id, writing, text) => {
      const alone = rows.get(id)?.turn === writing.turn
      const turn = moved(id)
      if (alone && text !== null) keep(id, text, { turn, at: writing.at })
    },
    forget: () => {
      clock += 1
      floor = clock
      rows.clear()
    },
  }
}
