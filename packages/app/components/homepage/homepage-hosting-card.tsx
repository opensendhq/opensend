import { HOMEPAGE_HOSTING_CARD_CLASS } from '@/constants/homepage-hosting'
import type { HomepageHostingCardProps } from '@/types/interfaces/homepage'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepageHostingCard({ label, children, footer }: HomepageHostingCardProps) {
  return (
    <div className={HOMEPAGE_HOSTING_CARD_CLASS}>
      <p className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground border-b px-4 py-3')}>{label}</p>
      {children}
      {footer ? <div className="border-t px-4 py-3">{footer}</div> : null}
    </div>
  )
}
