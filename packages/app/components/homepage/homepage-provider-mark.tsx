import type { HomepageProviderMarkProps } from '@/types/interfaces/homepage'
import { cn } from '@repo/ui/lib/utils'

export function HomepageProviderMark({ provider, className }: HomepageProviderMarkProps) {
  const Mark = provider.icon

  return <Mark className={cn('size-4 shrink-0', className)} />
}
