import { cn } from '#ui/lib/utils'
import type { FigureTabsProps } from '#ui/types/interfaces/tones'
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui'
import type { CSSProperties } from 'react'

export function FigureTabs<T extends string>({
  items,
  value,
  onValueChange,
  tone,
  turn,
  className,
  'aria-label': ariaLabel,
}: FigureTabsProps<T>) {
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) onValueChange(next as T)
      }}
      aria-label={ariaLabel}
      data-tone={tone}
      className={cn('bg-border flex gap-px', className)}
    >
      {items.map((item) => {
        const active = item.value === value

        return (
          <ToggleGroupPrimitive.Item
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className={cn(
              'group/tab relative flex h-14 min-w-0 cursor-pointer items-center gap-3 px-4 text-left outline-none transition-hover sm:h-16 sm:flex-1 sm:px-5',
              active
                ? 'bg-card text-foreground flex-1'
                : 'bg-background text-muted-foreground hover:bg-card hover:text-foreground focus-visible:bg-card focus-visible:text-foreground',
            )}
          >
            <span
              aria-hidden
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-[7px] transition-hover [&_svg]:size-[18px]',
                active
                  ? 'bg-tone text-tone-on shadow-[0_2px_0_0_var(--tone-edge)]'
                  : 'bg-gray-a3 text-muted-foreground group-hover/tab:text-foreground',
              )}
            >
              <item.icon />
            </span>
            <span
              className={cn(
                'min-w-0 truncate text-[15px] font-medium tracking-[-0.01em] sm:text-[17px]',
                active ? null : 'max-sm:sr-only',
              )}
            >
              {item.label}
            </span>
            {active ? (
              <span
                aria-hidden
                data-turn={turn ? '' : undefined}
                style={turn ? ({ '--turn': `${turn}ms` } as CSSProperties) : undefined}
                className="bg-tone absolute inset-x-0 bottom-0 h-0.5"
              />
            ) : null}
          </ToggleGroupPrimitive.Item>
        )
      })}
    </ToggleGroupPrimitive.Root>
  )
}
