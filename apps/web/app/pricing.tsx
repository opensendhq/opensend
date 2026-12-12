import { APP_PATHS } from '@repo/api/constants/app-paths'
import { HomepagePricingPage } from '@repo/app/components/homepage/homepage-pricing-page'
import { homepageSiteMeta } from '@repo/app/lib/homepage-site-meta'

export const meta = () => homepageSiteMeta(APP_PATHS.PRICING)

export default function PricingRoute() {
  return <HomepagePricingPage />
}
