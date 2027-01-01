import { BRANDS_LANGUAGES } from '#ui/constants/brands-languages'
import { BRANDS_COMPANIES } from '#ui/constants/brands-companies'
import { BRANDS_DNS_CLOUDS } from '#ui/constants/brands-dns-clouds'
import { BRANDS_DNS_REGISTRARS } from '#ui/constants/brands-dns-registrars'
import { BRANDS_SENDERS } from '#ui/constants/brands-senders'
import { BRANDS_STACK } from '#ui/constants/brands-stack'
import { BRANDS_REST } from '#ui/constants/brands-rest'
import type { Brand } from '#ui/types/types/docs'
import { BRANDS } from '#ui/constants/brands'

export const BRANDS_ALL: Record<string, Brand> = {
  ...BRANDS,
  ...BRANDS_LANGUAGES,
  ...BRANDS_COMPANIES,
  ...BRANDS_SENDERS,
  ...BRANDS_STACK,
  ...BRANDS_REST,
  ...BRANDS_DNS_REGISTRARS,
  ...BRANDS_DNS_CLOUDS,
}
