import type {
  DashboardThreadEmailsState,
  DashboardThreadFold,
  DashboardThreadFoldState,
} from '@/types/interfaces/dashboard-thread'
import { useState } from 'react'

export function useDashboardThreadFold(
  { emails, isWhole }: Pick<DashboardThreadEmailsState, 'emails' | 'isWhole'>,
  asked: string | null,
): DashboardThreadFold {
  const [fold, setFold] = useState<DashboardThreadFoldState>({ open: {}, landing: null })
  const fresh = emails.filter(({ id }) => !Object.hasOwn(fold.open, id))
  const newest = emails.at(-1)?.id
  const wanted = emails.find(({ id }) => id === asked)?.id
  const waits = asked !== null && wanted === undefined && !isWhole
  const lands = fold.landing === null && !waits && newest !== undefined

  if (fresh.length > 0 || lands) {
    const unread = fresh.find(({ read }) => !read)?.id
    setFold({
      landing: fold.landing ?? (waits ? null : (wanted ?? unread ?? newest ?? null)),
      open: {
        ...fold.open,
        ...Object.fromEntries(
          fresh.map(({ id, read }) => [id, !read || id === newest || id === wanted]),
        ),
      },
    })
  }

  return {
    landing: fold.landing,
    isOpen: (id) => fold.open[id] ?? false,
    toggle: (id) =>
      setFold((current) => ({ ...current, open: { ...current.open, [id]: !current.open[id] } })),
  }
}
