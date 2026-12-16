import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'
import { cn } from '@repo/ui/lib/utils'

export function HomepageMarkOpenEmail({ className }: HomepageMarkProps) {
  return <OpenEmailMark className={cn('shrink-0', className)} />
}
