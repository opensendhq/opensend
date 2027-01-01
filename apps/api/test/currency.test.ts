import { expect, test } from 'bun:test'
import { currencyDigits, moneyText } from '#api/constants/currency'

const plain = (amount: number, currency: string) =>
  moneyText(amount, currency).replace(/\s/g, ' ')

test('an amount is written in the money it was charged in', () => {
  expect(plain(2_000, 'usd')).toBe('$20.00')
  expect(plain(1_234_567, 'USD')).toBe('$12,345.67')
  expect(plain(0, 'usd')).toBe('$0.00')
  expect(plain(1_849, 'eur')).toBe('€18.49')
  expect(plain(14_900, 'all')).toBe('ALL 149.00')
})

test('a currency with no smaller coin is not divided by a hundred', () => {
  expect(plain(3_000, 'jpy')).toBe('¥3,000')
  expect(plain(29_000, 'krw')).toBe('₩29,000')
  expect(plain(12_500, 'xaf')).toBe('FCFA 12,500')
  expect(currencyDigits('JPY')).toBe(0)
})

test('a currency whose coin is a thousandth is divided by a thousand', () => {
  expect(plain(6_150, 'kwd')).toBe('KWD 6.150')
  expect(plain(7_540, 'bhd')).toBe('BHD 7.540')
  expect(currencyDigits('tnd')).toBe(3)
})

test('the two that Stripe still counts in hundredths are read that way', () => {
  expect(plain(280_000, 'isk')).toBe('ISK 2,800.00')
  expect(plain(7_500_000, 'ugx')).toBe('UGX 75,000.00')
})
