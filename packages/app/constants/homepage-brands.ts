import { BRANDS_COMPANIES } from '@repo/ui/constants/brands-companies'
import { BRANDS_SENDERS } from '@repo/ui/constants/brands-senders'
import { BRANDS_STACK } from '@repo/ui/constants/brands-stack'
import type { Brand } from '@repo/ui/types/types/docs'

export const HOMEPAGE_STACK_BRANDS: Record<string, Brand> = { ...BRANDS_COMPANIES, ...BRANDS_STACK }

export const HOMEPAGE_SENDER_BRANDS: Record<string, Brand> = {
  ...BRANDS_COMPANIES,
  ...BRANDS_SENDERS,
}
