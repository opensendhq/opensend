import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { AppMark } from '@repo/ui/components/app-mark'
import { cn } from '@repo/ui/lib/utils'

export function HomepageMarkPlatform({ className }: HomepageMarkProps) {
  return <AppMark label="" className={cn('shrink-0', className)} />
}
