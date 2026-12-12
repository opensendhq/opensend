import { DashboardStarterCard } from '@/components/dashboard/dashboard-starter-card'
import {
  DASHBOARD_STARTER_AREA_CLASS,
  DASHBOARD_STARTER_BLANK_ENTRIES,
  DASHBOARD_STARTER_FAILED_DETAIL,
  DASHBOARD_STARTER_FAILED_TITLE,
  DASHBOARD_STARTER_GRID_COLUMNS,
  DASHBOARD_STARTER_LIST_CLASS,
  DASHBOARD_STARTER_LIST_LABEL,
  DASHBOARD_STARTER_NO_MATCH_DETAIL,
  DASHBOARD_STARTER_NO_MATCH_TITLE,
  DASHBOARD_STARTER_ROW_CLASS,
  DASHBOARD_STARTER_ROW_HEIGHT,
} from '@/constants/dashboard-starters'
import { useDashboardStarterKeys } from '@/hooks/use-dashboard-starter-keys'
import { useDashboardStarterPreviews } from '@/hooks/use-dashboard-starter-previews'
import { starterOptionId } from '@/lib/dashboard-starters'
import type {
  DashboardStarterCardsProps,
  DashboardStarterEntry,
} from '@/types/interfaces/dashboard-starters'
import { MagnifyingGlass, WarningCircle } from '@phosphor-icons/react'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ScrollArea } from '@repo/ui/components/scroll-area'
import { VirtualGrid } from '@repo/ui/components/virtual-grid'
import { EMPTY_SLOT_SIZES, SCROLL_FADE_CLASS, TONE_VALUES } from '@repo/ui/constants/ui'
import { useScrollEdges } from '@repo/ui/hooks/use-scroll-edges'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { cn } from '@repo/ui/lib/utils'
import { useCallback, useId, useMemo } from 'react'

const entryKey = (entry: DashboardStarterEntry): string => entry.id

export function DashboardStarterCards({
  entries,
  picked,
  style,
  pending,
  failed,
  list,
  listRef,
  onPick,
  onSubmit,
  onRetry,
}: DashboardStarterCardsProps) {
  const base = useId()
  const { ref: watch, above, below } = useScrollEdges()
  const want = useDashboardStarterPreviews()
  const optionId = useCallback((id: string) => starterOptionId(base, id), [base])
  const ids = useMemo(
    () => entries.filter((entry) => entry.icon || entry.starter).map(entryKey),
    [entries],
  )
  const onKeyDown = useDashboardStarterKeys({ list, ids, picked, optionId, onPick, onSubmit })
  const unmatched =
    !pending && !failed && entries.length === DASHBOARD_STARTER_BLANK_ENTRIES().length

  return (
    <div
      data-fade-top={above || undefined}
      data-fade-bottom={below || undefined}
      className={cn(SCROLL_FADE_CLASS, DASHBOARD_STARTER_AREA_CLASS)}
    >
      <ScrollArea ref={watch} className="h-full">
        <div
          ref={listRef}
          role="listbox"
          tabIndex={0}
          aria-label={DASHBOARD_STARTER_LIST_LABEL()}
          aria-activedescendant={optionId(picked)}
          onKeyDown={onKeyDown}
          className={DASHBOARD_STARTER_LIST_CLASS}
        >
          <VirtualGrid
            items={entries}
            itemKey={entryKey}
            columns={DASHBOARD_STARTER_GRID_COLUMNS}
            rowHeight={DASHBOARD_STARTER_ROW_HEIGHT}
            rowClassName={DASHBOARD_STARTER_ROW_CLASS}
            renderItem={(entry) => (
              <DashboardStarterCard
                entry={entry}
                optionId={optionId(entry.id)}
                selected={entry.id === picked}
                style={entry.id === picked ? style : null}
                onPick={onPick}
                want={want}
              />
            )}
          />
        </div>
        {failed ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.COMPACT}
            tone={TONE_VALUES.ERROR}
            icon={WarningCircle}
            title={DASHBOARD_STARTER_FAILED_TITLE()}
            description={DASHBOARD_STARTER_FAILED_DETAIL()}
            action={retryAction(onRetry)}
          />
        ) : unmatched ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.COMPACT}
            icon={MagnifyingGlass}
            title={DASHBOARD_STARTER_NO_MATCH_TITLE()}
            description={DASHBOARD_STARTER_NO_MATCH_DETAIL()}
          />
        ) : null}
      </ScrollArea>
    </div>
  )
}
