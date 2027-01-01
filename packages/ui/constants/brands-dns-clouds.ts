import type { Brand } from '#ui/types/types/docs'
import { siGooglecloud } from 'simple-icons'
import { brandOf } from '#ui/lib/brand'

export const BRANDS_DNS_CLOUDS: Record<string, Brand> = {
  'google-cloud': brandOf(siGooglecloud),
}
