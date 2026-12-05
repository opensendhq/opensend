import { cn } from '#ui/lib/utils'
import { buttonVariants } from '#ui/components/button'
import { CaretLeft, CaretRight } from '@phosphor-icons/react'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '#ui/components/select'
import { getMonth, format, getYear } from 'date-fns'
import { m } from '@repo/messages/paraglide/messages'
import type { CalendarCaptionProps } from '#ui/types/interfaces/ui'

export function CalendarCaption({
  handlePreviousMonth,
  displayMonth,
  handleMonthChange,
  handleYearChange,
  years,
  handleNextMonth,
}: CalendarCaptionProps) {
  return (
    <div className="flex w-full items-center justify-between px-1">
      <button
        onClick={() => handlePreviousMonth(displayMonth)}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'iconCompact' }),
          'rounded-md',
          'transition-hover bg-transparent opacity-50 hover:opacity-100',
        )}
      >
        <CaretLeft className="h-4 w-4" />
      </button>


      <div className="-ml-2 flex items-center gap-1">
        <Select value={getMonth(displayMonth).toString()} onValueChange={handleMonthChange}>
          <SelectTrigger
            aria-label={m['app.calendar.month']()}
            className="w-[110px] border-none bg-transparent px-2 text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-[min(280px,var(--radix-select-content-available-height))]">
            {Array.from({ length: 12 }, (_, i) => {
              const monthDate = new Date(2024, i, 1)
              return (
                <SelectItem key={i} value={i.toString()}>
                  {format(monthDate, 'LLLL')}
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>

        <Select value={getYear(displayMonth).toString()} onValueChange={handleYearChange}>
          <SelectTrigger
            aria-label={m['app.calendar.year']()}
            className="w-[86px] border-none bg-transparent px-2 text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-[min(280px,var(--radix-select-content-available-height))]">
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <button
        onClick={() => handleNextMonth(displayMonth)}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'iconCompact' }),
          'rounded-md',
          'transition-hover bg-transparent opacity-50 hover:opacity-100',
        )}
      >
        <CaretRight className="h-4 w-4" />
      </button>
    </div>
  )
}
