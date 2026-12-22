import type { HomepageLinkMarkProps } from '@/types/interfaces/homepage'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { cn } from '@repo/ui/lib/utils'

export function HomepageLinkMark({ link, className }: HomepageLinkMarkProps) {
  const Icon = link.icon

  if (link.mark) return <LanguageMark language={link.mark} className={className} />
  return Icon ? <Icon className={cn('text-muted-foreground shrink-0', className)} /> : null
}
