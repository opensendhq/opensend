import type { NoticeProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'

const noticeVariants = cva(
  'flex items-start gap-2 rounded-lg border px-3 py-2 text-support ds:text-sm',
  {
    variants: {
      still: {
        true: '',
        false:
          'animate-in fade-in-0 slide-in-from-top-1 duration-(--glass-duration) ease-(--glass-ease)',
      },
      tone: {
        muted: 'text-muted-foreground border-dashed',
        good: 'border-emerald-500/35 bg-emerald-500/[0.06] text-emerald-800 dark:text-emerald-300',
        warn: 'border-amber-500/40 bg-amber-500/[0.07] text-amber-800 dark:text-amber-300',
        bad: 'border-destructive/40 bg-destructive/[0.06] text-destructive',
      },
    },
    defaultVariants: {
      still: false,
      tone: 'muted',
    },
  },
)

export function Notice({ icon: Icon, children, className, still, tone }: NoticeProps) {
  return (
    <div className={cn(noticeVariants({ still, tone }), className)}>
      {Icon && <Icon className="mt-0.5 size-3.5 shrink-0" />}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}
