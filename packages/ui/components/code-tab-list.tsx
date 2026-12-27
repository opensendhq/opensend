import { BRANDS_LANGUAGES } from '#ui/constants/brands-languages'
import { LanguageMark } from '#ui/components/docs/language-mark'
import type { CodeTabListProps } from '#ui/types/interfaces/ui'
import { TabIndicator } from '#ui/components/tab-indicator'
import { TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import { useId } from 'react'

export function CodeTabList({ items, value, onValueChange, label }: CodeTabListProps) {
  const tabsId = useId()

  return (
    <div
      role="tablist"
      aria-label={label}
      className="relative -mb-px flex min-w-0 flex-1 gap-1 overflow-x-auto overflow-y-hidden"
    >
      {items.map((item) => {
        const active = item.value === value

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(item.value)}
            className={cn(
              'relative flex shrink-0 items-center gap-2 px-2.5 py-2.5 text-[12.5px] font-medium',
              'focus-visible:ring-ring transition-hover focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
              active
                ? 'text-foreground pointer-events-none cursor-default'
                : 'text-muted-foreground hover:text-foreground cursor-pointer',
            )}
          >
            <LanguageMark language={item.mark} brands={BRANDS_LANGUAGES} />
            <span className="truncate">{item.label}</span>
            {active && (
              <TabIndicator
                layoutId={`${tabsId}-underline`}
                variant={TAB_INDICATOR_VARIANTS.UNDERLINE}
                className="bottom-0 rounded-none"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
