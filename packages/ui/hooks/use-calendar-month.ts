import { addMonths, subMonths, getYear, setYear, setMonth } from 'date-fns'
import { useCallback, useMemo, useState } from 'react'
import type { UseCalendarMonthOptions } from '#ui/types/interfaces/ui'
import { firstSelectedDate } from '#ui/lib/first-selected-date'

export function useCalendarMonth({
  month,
  defaultMonth,
  selected,
  yearRange,
}: UseCalendarMonthOptions) {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    () => month ?? defaultMonth ?? firstSelectedDate(selected) ?? new Date(),
  )
  const [thisYear] = useState<number>(() => new Date().getFullYear())

  const years = useMemo(() => {
    const anchor = thisYear
    const displayed = getYear(currentMonth)
    const span = new Set<number>()
    for (let year = anchor - yearRange; year <= anchor + yearRange; year++) span.add(year)
    span.add(displayed)
    return Array.from(span).sort((a, b) => a - b)
  }, [thisYear, yearRange, currentMonth])

  const handleMonthChange = useCallback(
    (monthIndex: string) => {
      const parsedMonth = parseInt(monthIndex, 10)

      if (!Number.isFinite(parsedMonth) || parsedMonth < 0 || parsedMonth > 11) {
        console.warn(`Invalid month value: ${monthIndex}. Expected 0-11, got ${parsedMonth}`)
        return
      }

      const newDate = setMonth(currentMonth, parsedMonth)
      setCurrentMonth(newDate)
    },
    [currentMonth],
  )

  const handleYearChange = useCallback(
    (year: string) => {
      const parsedYear = parseInt(year, 10)
      if (!Number.isFinite(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
        console.warn(`Invalid year value: ${year}. Expected 1900-2100, got ${parsedYear}`)
        return
      }

      const newDate = setYear(currentMonth, parsedYear)
      setCurrentMonth(newDate)
    },
    [currentMonth],
  )

  const handlePreviousMonth = useCallback((displayMonth: Date) => {
    setCurrentMonth(subMonths(displayMonth, 1))
  }, [])

  const handleNextMonth = useCallback((displayMonth: Date) => {
    setCurrentMonth(addMonths(displayMonth, 1))
  }, [])

  return {
    currentMonth,
    setCurrentMonth,
    years,
    handleMonthChange,
    handleYearChange,
    handlePreviousMonth,
    handleNextMonth,
  }
}
