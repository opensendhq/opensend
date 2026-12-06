import type { DateFieldProps } from '#ui/types/interfaces/ui'
import { Popover, PopoverContent, PopoverTrigger } from '#ui/components/popover'
import { useCalendarPreferences } from '#ui/hooks/use-calendar-preferences'
import { CalendarBlank } from '@phosphor-icons/react'
import { POPOVER_ALIGNS } from '#ui/constants/ui'
import { Suspense, useCallback, useMemo, useState } from 'react'
import { Button } from '#ui/components/button'
import { lazyChunk } from '#ui/lib/lazy-chunk'
import type { Matcher } from 'react-day-picker'
import { m } from '@repo/messages/paraglide/messages'
import { format } from 'date-fns'
import { cn } from '#ui/lib/utils'
import { loadCalendar, preloadCalendar, parseDay } from '#ui/lib/date-time-fields'

const Calendar = lazyChunk(async () => ({ default: (await loadCalendar()).Calendar }))

export const DateField = ({
  value,
  onChange,
  pattern,
  disabled,
  id,
  min,
  max,
  placeholder = m['app.dateTimeFields.pickDate'](),
  clearable = false,
  compact = false,
  align = POPOVER_ALIGNS.START,
  className,
}: DateFieldProps) => {
  const [open, setOpen] = useState(false)
  const prefs = useCalendarPreferences()
  const activePattern = pattern ?? prefs.shortDatePattern

  const selected = useMemo(() => parseDay(value), [value])

  const disabledDays = useMemo(() => {
    const before = parseDay(min)
    const after = parseDay(max)
    const matchers: Matcher[] = []
    if (before) matchers.push({ before })
    if (after) matchers.push({ after })
    return matchers.length ? matchers : undefined
  }, [min, max])

  const handleSelect = useCallback(
    (next?: Date) => {
      if (!next) {
        if (!clearable) return
        onChange('')
        setOpen(false)
        return
      }
      onChange(format(next, 'yyyy-MM-dd'))
      setOpen(false)
    },
    [onChange, clearable],
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          size={compact ? 'sm' : 'md'}
          disabled={disabled}
          onPointerEnter={preloadCalendar}
          onFocus={preloadCalendar}
          className={cn(
            'w-full justify-start gap-2 font-normal',
            compact && 'gap-1.5 px-1.5 text-caption',
            className,
          )}
        >
          <CalendarBlank
            className={cn('text-muted-foreground shrink-0', compact ? 'h-3.5 w-3.5' : 'h-4 w-4')}
          />
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>
            {selected ? format(selected, activePattern) : placeholder}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Suspense fallback={<div aria-hidden className="h-[315px] w-[276px]" />}>
          <Calendar
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            disabled={disabledDays}
            defaultMonth={selected}
            initialFocus
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  )
}
