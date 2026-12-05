import type { DashboardEnv } from '#api/types/interfaces/dashboard'
import type { Polar } from '@polar-sh/sdk'
import type { ProductPriceFixedCreate } from '@polar-sh/sdk/models/components/productpricefixedcreate.js'
import type { ProductPriceMeteredUnitCreate } from '@polar-sh/sdk/models/components/productpricemeteredunitcreate.js'

export type DashboardPolar = Polar

export type DashboardPolarPrice = ProductPriceFixedCreate | ProductPriceMeteredUnitCreate

export type DashboardBillingProductName = keyof Pick<
  DashboardEnv,
  | 'POLAR_PRO_PRODUCT_ID'
  | 'POLAR_PRO_YEARLY_PRODUCT_ID'
  | 'POLAR_BUSINESS_PRODUCT_ID'
  | 'POLAR_BUSINESS_YEARLY_PRODUCT_ID'
>
