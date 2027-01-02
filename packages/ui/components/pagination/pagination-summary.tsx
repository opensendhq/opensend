import { getLocale } from '@repo/messages/paraglide/runtime'
import { AnimatedNumber } from '#ui/components/animated-number'
import type { PaginationSummaryProps } from '#ui/types/interfaces/ui'
import { Skeleton } from '#ui/components/skeleton'
import { m } from '@repo/messages/paraglide/messages'

export function PaginationSummary({ isLoading, total, noun, from, to }: PaginationSummaryProps) {
  return isLoading ? (
    <Skeleton className="h-3 w-28" />
  ) : (
    <p className="text-muted-foreground text-[12.5px] tabular-nums">
      {total === 0 ? (
        m['app.pagination.empty']({ noun })
      ) : (
        <>
          <span className="text-foreground font-medium">
            <AnimatedNumber
              value={m['app.pagination.range']({
                from: from.toLocaleString(getLocale()),
                to: to.toLocaleString(getLocale()),
              })}
            />
          </span>{' '}
          <AnimatedNumber
            value={m['app.pagination.ofTotal']({ total: total.toLocaleString(getLocale()), noun })}
          />
        </>
      )}
    </p>
  )
}
