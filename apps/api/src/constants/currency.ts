export const CURRENCY_LOCALE: string = 'en-US'

export const CURRENCY_USUAL_DIGITS: number = 2

export const CURRENCY_DIGITS: Record<string, number> = {
  bif: 0,
  clp: 0,
  djf: 0,
  gnf: 0,
  jpy: 0,
  kmf: 0,
  krw: 0,
  mga: 0,
  pyg: 0,
  rwf: 0,
  vnd: 0,
  vuv: 0,
  xaf: 0,
  xof: 0,
  xpf: 0,
  bhd: 3,
  jod: 3,
  kwd: 3,
  omr: 3,
  tnd: 3,
}

export const currencyDigits = (currency: string): number =>
  CURRENCY_DIGITS[currency.toLowerCase()] ?? CURRENCY_USUAL_DIGITS

export const moneyText = (amount: number, currency: string): string => {
  const digits = currencyDigits(currency)
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount / 10 ** digits)
}
