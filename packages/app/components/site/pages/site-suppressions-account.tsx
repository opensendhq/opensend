import { SiteSuppressionsList } from '@/components/site/pages/site-suppressions-list'
import { SITE_SUPPRESSIONS_ACCOUNT_REASONS } from '@/constants/site-suppressions'

export function SiteSuppressionsAccount() {
  return <SiteSuppressionsList reasons={SITE_SUPPRESSIONS_ACCOUNT_REASONS} />
}
