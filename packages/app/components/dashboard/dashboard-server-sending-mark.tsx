import type { DashboardServerSendingMarkProps } from '@/types/interfaces/dashboard-server'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { AppMark } from '@repo/ui/components/app-mark'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'

export function DashboardServerSendingMark({ way, className }: DashboardServerSendingMarkProps) {
  if (way === DASHBOARD_SERVER_SENDINGS.OPENEMAIL) return <OpenEmailMark className={className} />
  if (way === DASHBOARD_SERVER_SENDINGS.CLOUDFLARE) {
    return <LanguageMark language={way} className={className} />
  }
  if (way === DASHBOARD_SERVER_SENDINGS.SES) {
    return <EnvelopeSimple aria-hidden className={className} />
  }
  return <AppMark label="" className={className} />
}
