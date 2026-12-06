import type { HomepageStackMarkProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { cn } from '@repo/ui/lib/utils'

export function HomepageStackMark({ part, className }: HomepageStackMarkProps) {
  if (part.mark) return <LanguageMark language={part.mark} className={className} />

  const Icon = part.icon

  return Icon ? <Icon aria-hidden className={cn('shrink-0', className)} /> : null
}
