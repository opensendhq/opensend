import { SCROLL_FADE_X_CLASS, TAB_INDICATOR_VARIANTS } from '#ui/constants/ui'
import { TabIndicator } from '#ui/components/tab-indicator'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import type { PageTabsProps } from '#ui/types/types/ui'
import { PageLink } from '#ui/components/page-link'
import { TabsContent } from '#ui/components/tabs'
import { Tabs as TabsPrimitive } from 'radix-ui'
import { FigureContext } from '#ui/lib/figure-context'
import { cn } from '#ui/lib/utils'
import * as React from 'react'

export function PageTabs<T extends string>({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  listClassName,
  barClassName,
  trailing,
  hideList = false,
  'aria-label': ariaLabel,
  children,
}: PageTabsProps<T>) {
  const inFigure = React.use(FigureContext)
  const indicatorId = React.useId()
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const edges = useScrollEdges()
  const watchEdges = edges.ref
  const setList = React.useCallback(
    (node: HTMLDivElement | null) => {
      listRef.current = node
      watchEdges(node)
    },
    [watchEdges],
  )

  const [ownValue, setOwnValue] = React.useState<T | undefined>(defaultValue)
  const selected = value ?? ownValue
  const navigational = items.some((item) => item.href !== undefined)

  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    const active = list.querySelector<HTMLElement>('[data-state="active"]')
    if (!active) return
    const start = active.offsetLeft
    const end = start + active.offsetWidth
    if (start >= list.scrollLeft && end <= list.scrollLeft + list.clientWidth) return
    list.scrollLeft = start - (list.clientWidth - active.offsetWidth) / 2
  }, [selected])

  const list = hideList ? null : (
    <TabsPrimitive.List
      ref={setList}
      aria-label={ariaLabel}
      data-fade-left={edges.left || undefined}
      data-fade-right={edges.right || undefined}
      className={cn(
        'relative flex w-full items-center gap-6 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_var(--border)]',
        (edges.left || edges.right) && SCROLL_FADE_X_CLASS,
        listClassName,
      )}
    >
      {items.map((item) => {
        const face = (
          <>
            <item.icon className="size-3.5 shrink-0" />
            {typeof item.label === 'function' ? item.label() : item.label}

            {item.value === selected && (
              <TabIndicator
                layoutId={indicatorId}
                variant={TAB_INDICATOR_VARIANTS.UNDERLINE}
                className="bottom-0"
                withinTrack
              />
            )}
          </>
        )
        const linked = !inFigure && item.href !== undefined && !item.disabled

        return (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            asChild={linked}
            className="ring-offset-background focus-visible:ring-ring text-muted-foreground hover:text-foreground data-[state=active]:text-foreground text-support ds:text-sm transition-hover relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-0.5 pb-2.5 pt-1 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-offset-0 disabled:pointer-events-none disabled:cursor-default"
          >
            {linked ? (
              <PageLink to={item.href as string} current={item.value === selected}>
                {face}
              </PageLink>
            ) : (
              face
            )}
          </TabsPrimitive.Trigger>
        )
      })}
    </TabsPrimitive.List>
  )

  return (
    <TabsPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      activationMode={navigational ? 'manual' : 'automatic'}
      onValueChange={(next) => {
        setOwnValue(next as T)
        onValueChange?.(next as T)
      }}
      className={className}
    >
      {barClassName || trailing ? (
        <div className={barClassName}>
          {list}
          {trailing}
        </div>
      ) : (
        list
      )}
      {children}
    </TabsPrimitive.Root>
  )
}

export { TabsContent }
