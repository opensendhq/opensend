import { FLOW_NODE_ICON_TONES, FLOW_NODE_MARKS, FLOW_NODE_TONES } from '#ui/constants/flow'
import type { FlowNodeCardProps } from '#ui/types/interfaces/flow'
import { Warning, WarningCircle } from '@phosphor-icons/react'
import { cva } from 'class-variance-authority'
import { Hint } from '#ui/components/hint'
import { cn } from '#ui/lib/utils'

const flowNodeCardVariants = cva(
  'bg-background group/flow-node pointer-events-auto relative flex h-full w-full items-center rounded-xl border shadow-xs transition-hover',
  {
    variants: {
      selected: {
        true: 'border-[var(--accent-solid)] ring-3 ring-[var(--accent-solid)]/15',
        false: 'hover:border-foreground/30',
      },
      muted: {
        true: 'bg-muted/50 border-dashed shadow-none',
        false: '',
      },
    },
    defaultVariants: {
      selected: false,
      muted: false,
    },
  },
)

const flowNodeMarkVariants = cva(
  'bg-background absolute -right-1.5 -top-1.5 z-[1] flex size-5 items-center justify-center rounded-full border shadow-xs [&_svg]:size-3',
  {
    variants: {
      mark: {
        [FLOW_NODE_MARKS.NONE]: 'hidden',
        [FLOW_NODE_MARKS.WARNING]: 'border-amber-500/50 text-amber-600 dark:text-amber-400',
        [FLOW_NODE_MARKS.PROBLEM]: 'border-rose-500/50 text-rose-600 dark:text-rose-400',
      },
    },
  },
)

export function FlowNodeCard({
  icon: Icon,
  title,
  summary,
  tone = FLOW_NODE_TONES.NEUTRAL,
  mark = FLOW_NODE_MARKS.NONE,
  markLabel,
  selected = false,
  muted = false,
  trailing,
  actions,
  label,
  onSelect,
  className,
}: FlowNodeCardProps) {
  return (
    <div
      data-selected={selected || undefined}
      className={cn(flowNodeCardVariants({ selected, muted }), className)}
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={selected}
        onClick={onSelect}
        className="focus-visible:ring-ring flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-xl py-2 pl-2.5 pr-2 text-left outline-none focus-visible:ring-2"
      >
        <span
          aria-hidden
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-lg',
            FLOW_NODE_ICON_TONES[tone],
          )}
        >
          <Icon className="size-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="text-foreground block truncate text-support font-medium leading-5">
            {title}
          </span>{' '}
          {summary ? (
            <span className="text-muted-foreground block truncate text-[11.5px] leading-4">
              {summary}
            </span>
          ) : null}
        </span>
        {trailing}
      </button>
      {actions ? <div className="shrink-0 pr-1.5">{actions}</div> : null}
      {mark !== FLOW_NODE_MARKS.NONE && (
        <Hint label={markLabel}>
          <span role="img" aria-label={markLabel} className={flowNodeMarkVariants({ mark })}>
            {mark === FLOW_NODE_MARKS.PROBLEM ? (
              <WarningCircle weight="fill" />
            ) : (
              <Warning weight="fill" />
            )}
          </span>
        </Hint>
      )}
    </div>
  )
}
