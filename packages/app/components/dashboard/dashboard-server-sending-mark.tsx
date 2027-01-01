import type { DashboardServerSendingMarkProps } from '@/types/interfaces/dashboard-server'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { AppMark } from '@repo/ui/components/app-mark'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'
import { ProductMark } from '@repo/ui/components/product-mark'

export function DashboardServerSendingMark({ way, className }: DashboardServerSendingMarkProps) {
  if (way === DASHBOARD_SERVER_SENDINGS.ENGINE) return <ProductMark className={className} />
  if (way === DASHBOARD_SERVER_SENDINGS.OPENEMAIL) return <OpenEmailMark className={className} />
  if (way === DASHBOARD_SERVER_SENDINGS.CLOUDFLARE) {
    return <LanguageMark language={way} className={className} />
  }
  if (way === DASHBOARD_SERVER_SENDINGS.SES) {
    return <LanguageMark language="amazon-ses" className={className} />
  }
  return <AppMark label="" className={className} />
}
