import type {
  DashboardRequestPace,
  DashboardRequestPaceOptions,
} from '#api/types/interfaces/dashboard-service-link'

export const requestPace = ({
  now,
  windowMs,
  slices,
}: DashboardRequestPaceOptions): DashboardRequestPace => {
  const counts = new Map<number, number>()
  const sliceNow = (): number => Math.floor((now() * slices) / windowMs)
  return {
    noted: () => {
      const slice = sliceNow()
      counts.set(slice, (counts.get(slice) ?? 0) + 1)
      for (const old of counts.keys()) if (old < slice - slices) counts.delete(old)
    },
    made: () => {
      const oldest = sliceNow() - slices
      return [...counts].reduce((sum, [slice, count]) => (slice < oldest ? sum : sum + count), 0)
    },
  }
}
