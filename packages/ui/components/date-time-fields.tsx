import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#ui/components/select'
import type { ChoiceFieldProps, DateFieldProps, TimeFieldProps } from '#ui/types/interfaces/ui'
import { Popover, PopoverContent, PopoverTrigger } from '#ui/components/popover'
import { useCalendarPreferences } from '#ui/hooks/use-calendar-preferences'
import { CalendarBlank, Clock } from '@phosphor-icons/react'
import { NONE, POPOVER_ALIGNS, SLOTS } from '#ui/constants/ui'
import { Suspense, useCallback, useMemo, useState } from 'react'
import { Button } from '#ui/components/button'
import { lazyChunk } from '#ui/lib/lazy-chunk'
import type { Matcher } from 'react-day-picker'
import { m } from '@repo/messages/paraglide/messages'
import { format, parse } from 'date-fns'
import { cn } from '#ui/lib/utils'
import { TIME_FORMATS } from '@repo/api/constants/settings'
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
export const TimeField = ({
  value,
  onChange,
  timeFormat,
  disabled,
  id,
  compact = false,
  className,
}: TimeFieldProps) => {
  const prefs = useCalendarPreferences()
  const activeTimeFormat = timeFormat ?? prefs.timeFormat

  const label = useCallback(
    (slot: string) => {
      if (activeTimeFormat === TIME_FORMATS.H24) return slot
      const parsed = parse(slot, 'HH:mm', new Date())
      return Number.isNaN(parsed.getTime())
        ? slot
        : format(parsed, 'h:mm aa')
    },
    [activeTimeFormat],
  )

  const slots = useMemo(
    () => (value && !SLOTS.includes(value) ? [value, ...SLOTS].sort() : SLOTS),
    [value],
  )

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger
        id={id}
        size={compact ? 'sm' : 'md'}
        className={cn('w-full gap-2', compact && 'gap-1.5 px-1.5 text-caption', className)}
      >
        <Clock
          className={cn('text-muted-foreground shrink-0', compact ? 'h-3.5 w-3.5' : 'h-4 w-4')}
        />
        <SelectValue placeholder={m['app.dateTimeFields.pickTime']()} />
      </SelectTrigger>

      <SelectContent className="max-h-[min(280px,var(--radix-select-content-available-height))]">
        {slots.map((slot) => (
          <SelectItem key={slot} value={slot}>
            {label(slot)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
export const ChoiceField = ({
  value,
  onChange,
  options,
  disabled,
  id,
  placeholder,
}: ChoiceFieldProps) => (
  <Select
    value={value === '' ? NONE : value}
    onValueChange={(next) => onChange(next === NONE ? '' : next)}
    disabled={disabled}
  >
    <SelectTrigger id={id} className="w-full">
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      {options.map((option) => (
        <SelectItem key={option.value || NONE} value={option.value || NONE}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)
