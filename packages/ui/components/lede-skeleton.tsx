import { Skeleton } from '#ui/components/skeleton'

export function LedeSkeleton() {
  return (
    <div aria-busy>
      <Skeleton className="mt-1.5 h-3 w-full rounded-full" />
      <Skeleton className="mt-1.5 h-3 w-3/5 rounded-full" />
    </div>
  )
}
