import type { HomepageDividerProps } from '@/types/interfaces/homepage'
import { PixelStrip } from '@repo/ui/components/pixel-strip'
import { cn } from '@repo/ui/lib/utils'

export function HomepageDivider({ className }: HomepageDividerProps) {
  return <PixelStrip className={cn('h-7 border-b', className)} />
}
