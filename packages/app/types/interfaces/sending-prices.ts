export interface SendingPriceTier {
  upTo?: number
  perThousand: number
}

export interface AmazonSesPlanPrice {
  name: string
  monthly: number
  tiers: SendingPriceTier[]
}

export interface AmazonSesPlanPrices {
  ESSENTIALS: AmazonSesPlanPrice
  PRO: AmazonSesPlanPrice
  ENTERPRISE: AmazonSesPlanPrice
}

export interface AmazonSesPrices {
  sent: number
  received: number
  receivedPieces: number
  attachmentGigabyte: number
  tenantMonthly: number
  tenantSent: number
  deliverabilityManager: number
  dedicatedStandard: number
  dedicatedManaged: number
  dedicatedManagedSent: number
  validation: number
  validationAutomatic: number
  archivedGigabyte: number
  archivedGigabyteMonthly: number
  mailManagerEndpoint: number
  mailManagerProcessed: number
  globalEndpoints: number
  globalDeliverability: number
  ownAddressesLeast: number
  pieceKilobytes: number
  freeCharges: number
  credits: number
}

export interface AmazonSesPlanIncludes {
  PRO_VALIDATIONS: number
  ENTERPRISE_VALIDATIONS: number
  ENTERPRISE_TENANTS: number
  ENTERPRISE_ENDPOINTS: number
}

export interface CloudflareEmailPrices {
  monthly: number
  included: number
  perThousand: number
}
