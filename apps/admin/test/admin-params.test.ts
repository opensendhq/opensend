import { describe, expect, test } from 'bun:test'
import {
  ADMIN_TEST_API,
  ADMIN_TEST_BAD_PERIODS,
  ADMIN_TEST_BROKEN_CUSTOM,
  ADMIN_TEST_CUSTOM_QUERY,
  ADMIN_TEST_DAY,
  ADMIN_TEST_EARLIER_DAY,
  ADMIN_TEST_ENV,
} from '@/constants/admin-tests'
import { ADMIN_OFFSET_MAX, ADMIN_PAGE_SIZE, ADMIN_PAGE_SIZE_MAX } from '@repo/api/constants/admin-contract'
import { ADMIN_SPAN_PRESETS, ADMIN_TIME_DEFAULT, ADMIN_TIME_PRESETS } from '@repo/api/constants/admin-ranges'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { listChoiceOf } from '@repo/app/lib/list-params'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from '@repo/ui/constants/lib'

process.env[ADMIN_TEST_ENV] = ADMIN_TEST_API

const {
  adminChoiceOf,
  adminPageOf,
  adminPageSizeOf,
  adminPeriodOf,
  adminSpanOf,
  adminTimeChange,
  adminTimeQuery,
} = await import('@/lib/admin-params')
const { ADMIN_PERIOD_DEFAULT, ADMIN_SPAN_CHOICES, ADMIN_SPAN_DEFAULT, ADMIN_USER_TABS } = await import(
  '@/constants/admin-data'
)
const { adminFilterKept, adminFilterShown } = await import('@/lib/admin-filter')
const { ADMIN_FILTER_ANY } = await import('@/constants/admin-data')

const params = (query: string): URLSearchParams => new URLSearchParams(query)

describe('the page an address asks for', () => {
  test('is the number it names, and the first page for anything that is not one', () => {
    expect(adminPageOf('3')).toBe(3)
    expect(adminPageOf('1')).toBe(1)
    for (const given of [null, '', '0', '-2', '2.5', 'two', '1e3', ' 4', '99999999999']) {
      expect([given, adminPageOf(given)]).toEqual([given, 1])
    }
  })

  test('never reaches past what the API would serve', () => {
    const last = Math.floor(ADMIN_OFFSET_MAX / DEFAULT_PAGE_SIZE) + 1
    expect(adminPageOf(String(last))).toBe(last)
    expect(adminPageOf(String(last + 1))).toBe(1)
  })

  test('has one of the sizes the pager offers, and the usual one otherwise', () => {
    for (const size of PAGE_SIZES) expect(adminPageSizeOf(String(size))).toBe(size)
    for (const given of [null, '', '10', '26', '1000', 'all']) {
      expect(adminPageSizeOf(given)).toBe(DEFAULT_PAGE_SIZE)
    }
  })

  test('the sizes the pager offers are sizes the API serves, and they start from the same one', () => {
    expect<number>(DEFAULT_PAGE_SIZE).toBe(ADMIN_PAGE_SIZE)
    expect(Math.max(...PAGE_SIZES)).toBeLessThanOrEqual(ADMIN_PAGE_SIZE_MAX)
  })
})

describe('the time an address asks for', () => {
  test('figures cover the last thirty days unless the address names another time', () => {
    expect(adminPeriodOf(params(''))).toEqual(ADMIN_PERIOD_DEFAULT)
    expect(ADMIN_PERIOD_DEFAULT.range).toBe(ADMIN_TIME_DEFAULT)
    expect(adminPeriodOf(params('range=week'))).toEqual({ range: TIME_RANGES.WEEK, from: '', to: '' })
    expect(adminPeriodOf(params('range=year'))).toEqual({ range: TIME_RANGES.YEAR, from: '', to: '' })
  })

  test('figures take today and all time too', () => {
    expect(adminPeriodOf(params('range=today'))).toEqual({ range: TIME_RANGES.TODAY, from: '', to: '' })
    expect(adminPeriodOf(params('range=all'))).toEqual({ range: TIME_RANGES.ALL, from: '', to: '' })
  })

  test('figures never take a time the API has no days for', () => {
    for (const range of ADMIN_TEST_BAD_PERIODS) {
      expect(adminPeriodOf(params(`range=${range}`))).toEqual(ADMIN_PERIOD_DEFAULT)
    }
  })

  test('a list is not narrowed by time unless the address says so, and it may ask for today', () => {
    expect(adminSpanOf(params(''))).toEqual(ADMIN_SPAN_DEFAULT)
    expect(ADMIN_SPAN_DEFAULT.range).toBe(TIME_RANGES.ALL)
    expect(adminSpanOf(params('range=today'))).toEqual({ range: TIME_RANGES.TODAY, from: '', to: '' })
    expect(adminSpanOf(params('range=nonsense'))).toEqual(ADMIN_SPAN_DEFAULT)
  })

  test('every time the panel offers is one the API takes', () => {
    for (const preset of ADMIN_SPAN_CHOICES) {
      expect(preset === TIME_RANGES.ALL || ADMIN_SPAN_PRESETS.includes(preset)).toBe(true)
    }
    for (const preset of ADMIN_TIME_PRESETS) expect(ADMIN_SPAN_PRESETS).toContain(preset)
  })

  test('days of one own need both ends, in order, or the usual time is used', () => {
    expect(adminPeriodOf(params(ADMIN_TEST_CUSTOM_QUERY))).toEqual({
      range: TIME_RANGES.CUSTOM,
      from: ADMIN_TEST_EARLIER_DAY,
      to: ADMIN_TEST_DAY,
    })
    for (const broken of ADMIN_TEST_BROKEN_CUSTOM) {
      expect([broken, adminPeriodOf(params(broken))]).toEqual([broken, ADMIN_PERIOD_DEFAULT])
      expect([broken, adminSpanOf(params(broken))]).toEqual([broken, ADMIN_SPAN_DEFAULT])
    }
  })

  test('what is sent to the API always names the time, all time included', () => {
    expect(adminTimeQuery(ADMIN_SPAN_DEFAULT)).toEqual({ range: 'all', from: undefined, to: undefined })
    expect(adminTimeQuery({ range: TIME_RANGES.MONTH, from: '', to: '' })).toEqual({
      range: 'month',
      from: undefined,
      to: undefined,
    })
    expect(
      adminTimeQuery({ range: TIME_RANGES.CUSTOM, from: ADMIN_TEST_EARLIER_DAY, to: ADMIN_TEST_DAY }),
    ).toEqual({ range: 'custom', from: ADMIN_TEST_EARLIER_DAY, to: ADMIN_TEST_DAY })
  })

  test('the address keeps only what differs from the usual time', () => {
    expect(adminTimeChange(ADMIN_PERIOD_DEFAULT, ADMIN_PERIOD_DEFAULT)).toEqual({ range: '', from: '', to: '' })
    expect(adminTimeChange({ range: TIME_RANGES.WEEK, from: '', to: '' }, ADMIN_PERIOD_DEFAULT)).toEqual({
      range: 'week',
      from: '',
      to: '',
    })
    expect(
      adminTimeChange(
        { range: TIME_RANGES.CUSTOM, from: ADMIN_TEST_EARLIER_DAY, to: ADMIN_TEST_DAY },
        ADMIN_SPAN_DEFAULT,
      ),
    ).toEqual({ range: 'custom', from: ADMIN_TEST_EARLIER_DAY, to: ADMIN_TEST_DAY })
    expect(
      adminTimeChange({ range: TIME_RANGES.MONTH, from: 'left', to: 'over' }, ADMIN_SPAN_DEFAULT),
    ).toEqual({ range: 'month', from: '', to: '' })
  })
})

describe('a choice an address asks for', () => {
  test('is the one it names when it is a choice, and the first one otherwise', () => {
    const tabs = Object.values(ADMIN_USER_TABS)
    expect(adminChoiceOf('sessions', tabs, ADMIN_USER_TABS.WORKSPACES)).toBe(ADMIN_USER_TABS.SESSIONS)
    for (const given of [null, '', 'billing', 'SESSIONS', 'constructor']) {
      expect(adminChoiceOf(given, tabs, ADMIN_USER_TABS.WORKSPACES)).toBe(ADMIN_USER_TABS.WORKSPACES)
    }
  })

  test('a filter of the dashboard falls back to its default when the address names no choice of it', () => {
    const tabs = Object.values(ADMIN_USER_TABS)
    expect(listChoiceOf(ADMIN_USER_TABS.SESSIONS, tabs, ADMIN_USER_TABS.WORKSPACES)).toBe(ADMIN_USER_TABS.SESSIONS)
    for (const given of [null, '', 'billing']) {
      expect(listChoiceOf(given, tabs, ADMIN_USER_TABS.WORKSPACES)).toBe(ADMIN_USER_TABS.WORKSPACES)
    }
    expect(listChoiceOf('aud_1', undefined, ADMIN_FILTER_ANY)).toBe('aud_1')
  })

  test('a filter left open shows as its first option and keeps nothing in the address', () => {
    expect(adminFilterShown('')).toBe(ADMIN_FILTER_ANY)
    expect(adminFilterShown('google')).toBe('google')
    expect(adminFilterKept(ADMIN_FILTER_ANY)).toBe('')
    expect(adminFilterKept('google')).toBe('google')
  })
})
