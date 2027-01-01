import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_BILLING_EXTRA_LABEL } from '#api/constants/dashboard-plans'
import { DASHBOARD_SYSTEM_LIGHT } from '#api/constants/dashboard-system-mail'
import { PRODUCT_NAME, PRODUCT_SITE_URL } from '#api/constants/product-config'
import {
  STRIPE_EXTRA_NAME,
  STRIPE_METADATA,
  STRIPE_METER_CUSTOMER,
  STRIPE_METER_VALUE,
  STRIPE_PORTAL_USE,
} from '#api/constants/stripe'
import type { StripeAccountLook } from '#api/types/interfaces/stripe'
import type { StripeMeterParams, StripePortalParams } from '#api/types/types/stripe'

export const STRIPE_LIVE_MARK: string = '_live_'

export const STRIPE_TAX_CODE: string = 'txcd_10103001'

export const STRIPE_TAX_ACTIVE: string = 'active'

export const STRIPE_ACCOUNT_LOOK: StripeAccountLook = {
  primary_color: DASHBOARD_SYSTEM_LIGHT.page,
  secondary_color: DASHBOARD_SYSTEM_LIGHT.button,
}

export const STRIPE_BRANDING_URL: string = 'https://dashboard.stripe.com/settings/branding'

export const STRIPE_HOOK_ON: string = 'enabled'

export const STRIPE_HOOK_ABOUT: string = `Tells ${PRODUCT_NAME} about plans and payments`

export const STRIPE_HOOK_SECRET_PROGRAM: string = 'envless'

export const STRIPE_HOOK_SECRET_COMMAND: string[] = [
  'var',
  'set',
  'STRIPE_WEBHOOK_SECRET',
  '--stdin',
  '--project',
  'server',
]

export const STRIPE_HOOK_SECRET_PLACE: Record<string, string> = {
  '--workspace': 'ENVLESS_WORKSPACE',
  '--product': 'ENVLESS_PRODUCT',
  '--env': 'ENVLESS_ENVIRONMENT',
}

export const STRIPE_EXTRA_UNIT: string = 'email'

export const STRIPE_EXTRA_ABOUT: string =
  'Emails sent past the number a plan holds, counted one by one and billed each month.'

export const STRIPE_METER: StripeMeterParams = {
  display_name: DASHBOARD_BILLING_EXTRA_LABEL,
  event_name: STRIPE_EXTRA_NAME,
  default_aggregation: { formula: 'sum' },
  customer_mapping: { type: 'by_id', event_payload_key: STRIPE_METER_CUSTOMER },
  value_settings: { event_payload_key: STRIPE_METER_VALUE },
}

export const STRIPE_PORTAL: StripePortalParams = {
  name: `${PRODUCT_NAME} billing`,
  metadata: { [STRIPE_METADATA.USE]: STRIPE_PORTAL_USE },
  business_profile: {
    privacy_policy_url: `${PRODUCT_SITE_URL}${APP_PATHS.PRIVACY}`,
    terms_of_service_url: `${PRODUCT_SITE_URL}${APP_PATHS.TERMS}`,
  },
  features: {
    customer_update: { enabled: true, allowed_updates: ['address', 'name', 'tax_id'] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: { enabled: true, mode: 'at_period_end', proration_behavior: 'none' },
    subscription_update: { enabled: false },
  },
}
