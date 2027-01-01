import type {
  AmazonSesPlanIncludes,
  AmazonSesPlanPrices,
  AmazonSesPrices,
  CloudflareEmailPrices,
  SendingPriceTier,
} from '@/types/interfaces/sending-prices'

export const SENDING_PRICES_READ_ON: string = '2027-01-01'

export const SENDING_PRICES_MONTH: string = 'January 2027'

export const SENDING_PRICES_UNIT: number = 1000

export const SENDING_PRICE_WHOLE: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}

export const SENDING_PRICE_EXACT: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 3,
}

export const SENDING_PRICE_ROUNDED: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}

export const AMAZON_SES_PRICING_URL: string = 'https://aws.amazon.com/ses/pricing/'

export const AMAZON_SES_PLANS_URL: string =
  'https://docs.aws.amazon.com/ses/latest/dg/pricing-plans.html'

export const CLOUDFLARE_EMAIL_PRICING_URL: string =
  'https://developers.cloudflare.com/email-service/platform/pricing/'

export const AMAZON_SES_PLAN_PRICES: AmazonSesPlanPrices = {
  ESSENTIALS: {
    name: 'Essentials',
    monthly: 0,
    tiers: [
      { upTo: 10_000_000, perThousand: 0.16 },
      { upTo: 100_000_000, perThousand: 0.14 },
      { perThousand: 0.11 },
    ],
  },
  PRO: {
    name: 'Pro',
    monthly: 105,
    tiers: [
      { upTo: 10_000_000, perThousand: 0.22 },
      { upTo: 100_000_000, perThousand: 0.17 },
      { perThousand: 0.12 },
    ],
  },
  ENTERPRISE: {
    name: 'Enterprise',
    monthly: 500,
    tiers: [
      { upTo: 10_000_000, perThousand: 0.23 },
      { upTo: 100_000_000, perThousand: 0.18 },
      { perThousand: 0.13 },
    ],
  },
}

export const AMAZON_SES_PRICES: AmazonSesPrices = {
  sent: 0.1,
  received: 0.1,
  receivedPieces: 0.09,
  attachmentGigabyte: 0.12,
  tenantMonthly: 0.005,
  tenantSent: 0.005,
  deliverabilityManager: 0.07,
  dedicatedStandard: 24.95,
  dedicatedManaged: 15,
  dedicatedManagedSent: 0.08,
  validation: 0.01,
  validationAutomatic: 0.01,
  archivedGigabyte: 2,
  archivedGigabyteMonthly: 0.19,
  mailManagerEndpoint: 50,
  mailManagerProcessed: 0.15,
  globalEndpoints: 0.03,
  globalDeliverability: 1250,
  ownAddressesLeast: 256,
  pieceKilobytes: 256,
  freeCharges: 3000,
  credits: 200,
}

export const AMAZON_SES_DELIVERABILITY_TIERS: SendingPriceTier[] = [
  { upTo: 10_000_000, perThousand: AMAZON_SES_PRICES.deliverabilityManager },
  { upTo: 100_000_000, perThousand: 0.05 },
  { perThousand: 0.02 },
]

export const AMAZON_SES_MANAGED_TIERS: SendingPriceTier[] = [
  { upTo: 10_000_000, perThousand: AMAZON_SES_PRICES.dedicatedManagedSent },
  { upTo: 50_000_000, perThousand: 0.04 },
  { upTo: 100_000_000, perThousand: 0.02 },
  { perThousand: 0.004 },
]

export const AMAZON_SES_PLAN_INCLUDES: AmazonSesPlanIncludes = {
  PRO_VALIDATIONS: 2500,
  ENTERPRISE_VALIDATIONS: 5000,
  ENTERPRISE_TENANTS: 1000,
  ENTERPRISE_ENDPOINTS: 1,
}

export const AMAZON_SES_PLANS_SINCE: string = '2026-07-21'

export const AMAZON_SES_PRICE_LIST_DAY: string = '2026-12-18'

export const AMAZON_SES_PRICE_LIST_URL: string =
  'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonSES/current/us-east-1/index.json'

export const CLOUDFLARE_EMAIL_PRICES: CloudflareEmailPrices = {
  monthly: 5,
  included: 3000,
  perThousand: 0.35,
}
