import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { Polar, models } from '@polar-sh/sdk/2026-10'

export type DashboardPolar = Polar

export type DashboardPolarPrice = models.ProductPriceFixedCreate

export type DashboardPolarVisibility = models.ProductVisibility

export type DashboardBillingProductName = keyof Pick<
  DashboardEnv,
  | 'POLAR_STARTER_PRODUCT_ID'
  | 'POLAR_STARTER_YEARLY_PRODUCT_ID'
  | 'POLAR_PRO_PRODUCT_ID'
  | 'POLAR_PRO_YEARLY_PRODUCT_ID'
  | 'POLAR_BUSINESS_PRODUCT_ID'
  | 'POLAR_BUSINESS_YEARLY_PRODUCT_ID'
>
