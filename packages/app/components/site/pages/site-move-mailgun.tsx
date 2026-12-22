import { SiteMovePage } from '@/components/site/pages/site-move-page'
import { SITE_MOVE_MAILGUN } from '@/constants/site-move-mailgun'

export function SiteMoveMailgun() {
  return <SiteMovePage move={SITE_MOVE_MAILGUN} />
}
