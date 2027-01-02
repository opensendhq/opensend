import { FLOW_DROP_EFFECT, FLOW_NODE_ICON_TONES, FLOW_NODE_TONES } from '#ui/constants/flow'
import type { FlowPaletteItemProps } from '#ui/types/interfaces/flow'
import { cva } from 'class-variance-authority'
import { Hint } from '#ui/components/hint'

const flowPaletteItemVariants = cva(
  'focus-visible:ring-ring flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left text-[12.5px] outline-none transition-hover pointer-coarse:min-h-11 focus-visible:ring-2',
  {
    variants: {
      unavailable: {
        true: 'cursor-default opacity-45',
        false: 'cursor-grab hover:bg-[var(--glass-fill)] active:cursor-grabbing',
      },
    },
  },
)

export function FlowPaletteItem({
  icon: Icon,
  label,
  tone = FLOW_NODE_TONES.NEUTRAL,
  reason,
  dragFormat,
  dragValue,
  onPick,
  onDragChange,
  onDragStart,
}: FlowPaletteItemProps) {
  const unavailable = Boolean(reason)

  return (
    <Hint label={reason ?? undefined} side="right">
      <button
        type="button"
        draggable={!unavailable}
        aria-disabled={unavailable || undefined}
        className={flowPaletteItemVariants({ unavailable })}
        onClick={() => {
          if (!unavailable) onPick()
        }}
        onDragStart={(event) => {
          event.dataTransfer.setData(dragFormat, dragValue)
          event.dataTransfer.effectAllowed = FLOW_DROP_EFFECT
          onDragStart?.(event)
          onDragChange?.(true)
        }}
        onDragEnd={() => onDragChange?.(false)}
      >
        <span
          aria-hidden
          className={`flex size-7 shrink-0 items-center justify-center rounded-md ${FLOW_NODE_ICON_TONES[tone]}`}
        >
          <Icon className="size-3.5" />
        </span>
        <span className="min-w-0 truncate">{label}</span>
      </button>
    </Hint>
  )
}
