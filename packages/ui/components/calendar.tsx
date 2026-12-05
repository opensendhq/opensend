import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import { DayPicker } from 'react-day-picker'
import { buttonVariants } from '#ui/components/button'
import { cn } from '#ui/lib/utils'
import { useCalendarPreferences } from '#ui/hooks/use-calendar-preferences'
import { useCalendarMonth } from '#ui/hooks/use-calendar-month'
import type { CalendarProps } from '#ui/types/types/ui'
import { CALENDAR_DEFAULT_YEAR_RANGE } from '#ui/constants/ui'
import { CalendarCaption } from '#ui/components/calendar/calendar-caption'

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout,
  yearRange = CALENDAR_DEFAULT_YEAR_RANGE,
  ...props
}: CalendarProps) {
  const prefs = useCalendarPreferences()
  const {
    currentMonth,
    setCurrentMonth,
    years,
    handleMonthChange,
    handleYearChange,
    handlePreviousMonth,
    handleNextMonth,
  } = useCalendarMonth({
    month: props.month,
    defaultMonth: props.defaultMonth,
    selected: props.selected,
    yearRange,
  })

  return (
    <DayPicker
      weekStartsOn={prefs.weekStartsOn}
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      month={currentMonth}
      onMonthChange={setCurrentMonth}
      captionLayout={captionLayout}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-medium',
        nav: 'space-x-1 flex items-center',
        nav_button: cn(
          buttonVariants({ variant: 'outline', size: 'iconCompact' }),
          'rounded-md',
          'bg-transparent opacity-50 transition-hover hover:opacity-100',
        ),
        nav_button_previous: 'absolute left-1',
        nav_button_next: 'absolute right-1',
        table: 'w-full border-collapse space-y-1',
        head_row: 'flex',
        head_cell: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
        row: 'flex w-full mt-2',
        cell: 'h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20',
        day: cn(
          buttonVariants({ variant: 'ghost' }),
          'rounded-md',
          'h-9 w-9 p-0 font-normal aria-selected:opacity-100',
        ),
        day_range_end: 'day-range-end',
        day_selected:
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
        day_today: 'bg-accent text-accent-foreground',
        day_outside:
          'day-outside text-muted-foreground aria-selected:bg-accent/50 aria-selected:text-muted-foreground',
        day_disabled: 'text-muted-foreground opacity-50',
        day_range_middle: 'aria-selected:bg-accent aria-selected:text-accent-foreground',
        day_hidden: 'invisible',
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...props }) => (
          <CaretLeft className={cn('h-4 w-4', className)} {...props} />
        ),
        IconRight: ({ className, ...props }) => (
          <CaretRight className={cn('h-4 w-4', className)} {...props} />
        ),
        Caption: ({ displayMonth }) => (
          <CalendarCaption
            handlePreviousMonth={handlePreviousMonth}
            displayMonth={displayMonth}
            handleMonthChange={handleMonthChange}
            handleYearChange={handleYearChange}
            years={years}
            handleNextMonth={handleNextMonth}
          />
        ),
      }}
      {...props}
    />
  )
}
Calendar.displayName = 'Calendar'

export { Calendar }
