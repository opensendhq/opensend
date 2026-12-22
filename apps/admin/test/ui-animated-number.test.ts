import { textBetween } from '@repo/ui/lib/animated-number'
import { describe, expect, test } from 'bun:test'

const count = (from: string, to: string): string | null => {
  const between = textBetween(from, to)
  return between && `${between(0)} > ${between(0.5)} > ${between(1)}`
}

describe('the switch from one number to the next', () => {
  test('counts from the old number to the new one, and ends on the new text', () => {
    expect(count('0', '500')).toBe('0 > 250 > 500')
    expect(count('500', '0')).toBe('500 > 250 > 0')
    expect(count('900', '1,500')).toBe('900 > 1,200 > 1,500')
    expect(count('500,000', '20,000')).toBe('500,000 > 260,000 > 20,000')
    expect(count('1500', '2500')).toBe('1500 > 2000 > 2500')
  })

  test('takes the shape of the new text at once: money, a share and decimals', () => {
    expect(count('$20', '$200')).toBe('$20 > $110 > $200')
    expect(count('$20', '$16.67')).toBe('$20.00 > $18.34 > $16.67')
    expect(count('0%', '12.5%')).toBe('0.0% > 6.3% > 12.5%')
    expect(count('99.1%', '100%')).toBe('99% > 100% > 100%')
  })

  test('counts through a unit that changes', () => {
    expect(count('900', '1.2K')).toBe('0.9K > 1.1K > 1.2K')
    expect(count('1.2K', '900')).toBe('1,200 > 1,050 > 900')
    expect(count('512 MB', '1.5 GB')).toBe('0.5 GB > 1.0 GB > 1.5 GB')
    expect(count('0 B', '10 KB')).toBe('0 KB > 5 KB > 10 KB')
  })

  test('takes the words around a number at once', () => {
    expect(count('Covers 20,000 emails', 'Stops at 100 emails')).toBe(
      'Stops at 20,000 emails > Stops at 10,050 emails > Stops at 100 emails',
    )
    expect(textBetween('$20.00 a month', '$200.00 a year, 2 months free')?.(0)).toBe(
      '$20.00 a year, 2 months free',
    )
  })

  test('moves every number of a sentence', () => {
    expect(count('1 to 25', '26 to 50')).toBe('1 to 25 > 14 to 38 > 26 to 50')
    expect(textBetween('10 opened, 4 clicked.', '20 opened, 8 clicked.')?.(0.5)).toBe(
      '15 opened, 6 clicked.',
    )
  })

  test('switches at once where there is nothing to count', () => {
    expect(count('20', '20')).toBeNull()
    expect(count('$20', '$20.00')).toBeNull()
    expect(count('Free', '$20')).toBeNull()
    expect(count('$20', 'Free')).toBeNull()
    expect(count('', '12')).toBeNull()
    expect(count('Starter', 'Pro')).toBeNull()
  })

  test('leaves dates, times and periods alone', () => {
    expect(count('Resets on December 31', 'Resets on January 1')).toBeNull()
    expect(count('27 Nov 2026, 09:28', '3 Dec 2027, 12:05')).toBeNull()
    expect(count('9:41', '12:05')).toBeNull()
    expect(count('2026-12-22', '2027-01-03')).toBeNull()
    expect(count('In the last 24 hours', 'In the last 7 days')).toBeNull()
  })

  test('leaves versions, addresses and ids alone', () => {
    expect(count('1.2.0', '2.10.4')).toBeNull()
    expect(count('10.0.0.1', '84.23.1.9')).toBeNull()
    expect(count('v3', 'v14')).toBeNull()
    expect(count('key_12', 'key_90')).toBeNull()
  })
})
