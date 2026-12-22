import { SiteCardHead } from '@/components/site/site-card-head'
import type { SiteTextCardProps } from '@/types/interfaces/site'
import { CopyButton } from '@repo/ui/components/copy-button'
import { cn } from '@repo/ui/lib/utils'

export function SiteTextCard({ icon, title, text, copy, className }: SiteTextCardProps) {
  return (
    <div
      className={cn(
        'bg-card rounded-surface shadow-raised text-foreground min-w-0 overflow-hidden border',
        className,
      )}
    >
      <SiteCardHead icon={icon}>{title}</SiteCardHead>
      <div className="grid gap-4 p-5">
        <p className="text-[14px] leading-6 break-words">{text}</p>
        <CopyButton value={text} face="outline" className="justify-self-start">
          {copy}
        </CopyButton>
      </div>
    </div>
  )
}
