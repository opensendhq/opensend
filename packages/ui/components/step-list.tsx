import {
  STEP_LIST_DESCRIPTION_CLASSES,
  STEP_LIST_DURATION_MS,
  STEP_LIST_ICON_CLASSES,
  STEP_LIST_ITEM_CLASSES,
  STEP_LIST_MS_PER_SECOND,
  STEP_LIST_NUMBER_CLASSES,
  STEP_LIST_NUMBER_PAD,
  STEP_LIST_NUMBER_WIDTH,
  STEP_LIST_SENTENCE_CLASSES,
  STEP_LIST_SIZES,
  STEP_LIST_TITLE_CLASSES,
} from '#ui/constants/tones'
import { ICON_LIFT_CLASS } from '#ui/constants/ui'
import { useStillMotion } from '#ui/hooks/use-still-motion'
import { useTallest } from '#ui/hooks/use-tallest'
import { cn } from '#ui/lib/utils'
import type { StepListProps } from '#ui/types/interfaces/tones'
import { motion } from 'motion/react'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import { useRef } from 'react'

export function StepList({
  items,
  value,
  onValueChange,
  label,
  playing = false,
  duration = STEP_LIST_DURATION_MS,
  tone,
  size = STEP_LIST_SIZES.DEFAULT,
  className,
}: StepListProps) {
  const list = useRef<HTMLDivElement>(null)
  const minHeight = useTallest(list)
  const still = useStillMotion()
  const timed = playing && !still

  return (
    <ToggleGroupPrimitive.Root
      ref={list}
      type="single"
      orientation="vertical"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next)
      }}
      aria-label={label}
      data-tone={tone}
      style={minHeight ? { minHeight } : undefined}
      className={cn('flex min-w-0 flex-col lg:min-h-0!', className)}
    >
      {items.map((item, index) => {
        const active = item.id === value
        const Icon = item.icon

        return (
          <ToggleGroupPrimitive.Item
            key={item.id}
            value={item.id}
            className={cn(
              'group/step group/nav focus-visible:bg-card hover:bg-card relative flex min-w-0 flex-1 cursor-pointer flex-col justify-center border-b text-left outline-none transition-hover last:border-b-0',
              STEP_LIST_ITEM_CLASSES[size],
            )}
          >
            <span className="flex min-w-0 items-center gap-4">
              <span
                className={cn(
                  'shrink-0 font-mono tabular-nums transition-hover',
                  STEP_LIST_NUMBER_CLASSES[size],
                  active ? 'text-tone-ink' : 'text-muted-foreground',
                )}
              >
                {String(index + 1).padStart(STEP_LIST_NUMBER_WIDTH, STEP_LIST_NUMBER_PAD)}
              </span>
              <span
                className={cn(
                  'flex min-w-0 items-center gap-2.5 font-medium transition-hover',
                  STEP_LIST_TITLE_CLASSES[size],
                  active
                    ? 'text-foreground'
                    : 'text-muted-foreground group-hover/step:text-foreground',
                )}
              >
                <span aria-hidden className="flex shrink-0">
                  <Icon className={cn(STEP_LIST_ICON_CLASSES[size], ICON_LIFT_CLASS)} />
                </span>
                <span className="min-w-0 break-words">{item.title}</span>
              </span>
            </span>
            {item.description ? (
              <span
                className={cn(
                  'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300',
                  active ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                )}
              >
                <span
                  className={cn(
                    'text-muted-foreground block overflow-hidden',
                    STEP_LIST_DESCRIPTION_CLASSES[size],
                  )}
                >
                  <span className={cn('block', STEP_LIST_SENTENCE_CLASSES[size])}>
                    {item.description}
                  </span>
                </span>
              </span>
            ) : null}
            {active ? (
              <motion.span
                key={`${item.id}-${timed}`}
                aria-hidden
                initial={{ scaleX: timed ? 0 : 1 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: timed ? duration / STEP_LIST_MS_PER_SECOND : 0,
                  ease: 'linear',
                }}
                className="bg-tone absolute inset-x-0 -bottom-px h-0.5 origin-left"
              />
            ) : null}
          </ToggleGroupPrimitive.Item>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
