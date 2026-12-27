import {
  BRAND_CUSTOMER_IO,
  BRAND_MAILCHIMP,
  BRAND_POSTMARK,
  BRAND_SENDGRID,
  BRAND_SENDIO,
} from '#ui/constants/brand-art-senders'
import type { Brand } from '#ui/types/types/docs'
import { siMailgun } from 'simple-icons'
import { brandOf } from '#ui/lib/brand'

export const BRANDS_SENDERS: Record<string, Brand> = {
  mailgun: brandOf(siMailgun),
  sendio: BRAND_SENDIO,
  sendgrid: BRAND_SENDGRID,
  postmark: BRAND_POSTMARK,
  mailchimp: BRAND_MAILCHIMP,
  'customer-io': BRAND_CUSTOMER_IO,
}
