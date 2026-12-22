import type { StatTileProps } from '#ui/types/interfaces/analytics'
import { AnimatedNumber } from '#ui/components/animated-number'
import { Skeleton } from '#ui/components/skeleton'

export function StatTile({ label, value, detail, loading = false }: StatTileProps) {
  const showDetail = loading || Boolean(detail)

  return (
    <div className="bg-card ds:rounded-surface min-w-0 rounded-2xl border px-5 py-4">
      <div className="text-muted-foreground truncate text-caption font-medium uppercase tracking-[0.08em] ds:text-support ds:normal-case ds:tracking-normal">
        {label}
      </div>
      {loading ? (
        <div aria-busy className="mt-2 flex h-[26px] items-center">
          <Skeleton className="h-5 w-16" />
        </div>
      ) : (
        <div className="text-foreground -mb-1 mt-2 truncate pb-1 text-[26px] font-semibold leading-none tracking-tight">
          <AnimatedNumber value={value} />
        </div>
      )}
      {showDetail && (
        <div className="text-muted-foreground mt-1.5 truncate text-[11px]">
          {loading && detail === undefined ? (
            <Skeleton className="my-[0.25em] inline-block h-[0.8em] w-28 rounded-full align-middle" />
          ) : (
            <AnimatedNumber value={detail} />
          )}
        </div>
      )}
    </div>
  )
}
