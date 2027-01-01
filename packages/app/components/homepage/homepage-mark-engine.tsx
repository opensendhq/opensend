import type { HomepageMarkProps } from '@/types/interfaces/homepage'
import { ProductMark } from '@repo/ui/components/product-mark'
import { cn } from '@repo/ui/lib/utils'

export function HomepageMarkEngine({ className }: HomepageMarkProps) {
  return <ProductMark className={cn('group-hover/item:fill-current', className)} />
}
