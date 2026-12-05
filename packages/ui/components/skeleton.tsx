import { cn } from '#ui/lib/utils'

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('pixel-skeleton pointer-events-none', className)} {...props} />
}

export { Skeleton }
