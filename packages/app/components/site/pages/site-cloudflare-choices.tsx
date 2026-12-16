import { DashboardServerSendingChoices } from '@/components/dashboard/dashboard-server-sending-choices'
import { SiteWindow } from '@/components/site/site-window'
import {
  DASHBOARD_SERVER_CLOUDFLARE_NAME,
  DASHBOARD_SERVER_SENDING_BODY_CLASS,
  DASHBOARD_SERVER_SENDING_TITLE,
} from '@/constants/dashboard-server'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { m } from '@repo/messages/paraglide/messages'

export function SiteCloudflareChoices() {
  return (
    <SiteWindow
      label={m['site.cloudflare.windowLabel']({ name: DASHBOARD_SERVER_CLOUDFLARE_NAME })}
      title={DASHBOARD_SERVER_SENDING_TITLE()}
    >
      <div className={DASHBOARD_SERVER_SENDING_BODY_CLASS}>
        <DashboardServerSendingChoices
          value={DASHBOARD_SERVER_SENDINGS.PLATFORM}
          blocked={{}}
          disabled={false}
          onValueChange={() => undefined}
        />
      </div>
    </SiteWindow>
  )
}
