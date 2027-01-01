import {
  AMAZON_SES_PRICES,
  CLOUDFLARE_EMAIL_PRICES,
  SENDING_PRICE_EXACT,
  SENDING_PRICE_ROUNDED,
  SENDING_PRICE_WHOLE,
  SENDING_PRICES_UNIT,
} from '@/constants/sending-prices'
import type { AmazonSesPlanPrice } from '@/types/interfaces/sending-prices'
import { getLocale } from '@repo/messages/paraglide/runtime'

export const sendingPrice = (dollars: number): string =>
  new Intl.NumberFormat(
    getLocale(),
    Number.isInteger(dollars) ? SENDING_PRICE_WHOLE : SENDING_PRICE_EXACT,
  ).format(dollars)

export const sendingBill = (dollars: number): string =>
  new Intl.NumberFormat(getLocale(), SENDING_PRICE_ROUNDED).format(dollars)

const priceOf = (emails: number, perThousand: number): number =>
  (emails / SENDING_PRICES_UNIT) * perThousand

export const amazonSesPlanBill = ({ monthly, tiers }: AmazonSesPlanPrice, emails: number): number =>
  tiers.reduce(
    ({ bill, from }, { upTo = Infinity, perThousand }) => ({
      bill: bill + priceOf(Math.max(0, Math.min(emails, upTo) - from), perThousand),
      from: upTo,
    }),
    { bill: monthly, from: 0 },
  ).bill

export const amazonSesLooseBill = (emails: number): number => priceOf(emails, AMAZON_SES_PRICES.sent)

export const cloudflareEmailBill = (emails: number): number =>
  CLOUDFLARE_EMAIL_PRICES.monthly +
  priceOf(
    Math.max(0, emails - CLOUDFLARE_EMAIL_PRICES.included),
    CLOUDFLARE_EMAIL_PRICES.perThousand,
  )
