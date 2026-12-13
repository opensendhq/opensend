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
    selected: 'selected' in props ? props.selected : undefined,
    yearRange,
  })

  return (
    <DayPicker
      weekStartsOn={prefs.weekStartsOn}
      showOutsideDays={showOutsideDays}
      hideNavigation
      className={cn('p-3', className)}
      month={currentMonth}
      onMonthChange={setCurrentMonth}
      captionLayout={captionLayout}
      classNames={{
        months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
        month: 'space-y-4',
        month_caption: 'flex justify-center pt-1 relative items-center',
        caption_label: 'text-sm font-medium',
        month_grid: 'w-full border-collapse space-y-1',
        weekdays: 'flex',
        weekday: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
        week: 'flex w-full mt-2',
        day: 'h-9 w-9 text-center text-sm p-0 relative [&[aria-selected].day-range-end]:rounded-r-md [&[aria-selected].day-outside]:bg-accent/50 aria-selected:bg-accent first:aria-selected:rounded-l-md last:aria-selected:rounded-r-md focus-within:relative focus-within:z-20',
        day_button: cn(
          buttonVariants({ variant: 'ghost' }),
          'rounded-md',
          'h-9 w-9 p-0 font-normal',
        ),
        range_end: 'day-range-end',
        selected:
          '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:opacity-100 [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground [&>button]:focus:bg-primary [&>button]:focus:text-primary-foreground',
        today:
          '[&:not([aria-selected])>button]:bg-accent [&:not([aria-selected])>button]:text-accent-foreground',
        outside:
          'day-outside [&>button]:text-muted-foreground aria-selected:[&>button]:bg-accent/50 aria-selected:[&>button]:text-muted-foreground',
        disabled: '[&>button]:text-muted-foreground [&>button]:opacity-50',
        range_middle:
          'aria-selected:[&>button]:bg-accent aria-selected:[&>button]:text-accent-foreground',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        MonthCaption: ({ calendarMonth }) => (
          <CalendarCaption
            handlePreviousMonth={handlePreviousMonth}
            displayMonth={calendarMonth.date}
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
