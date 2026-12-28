import { DashboardReceivedFilesTable } from '@/components/dashboard/dashboard-received-files-table'
import { SiteWindow } from '@/components/site/site-window'
import {
  SITE_INBOUND_EMAIL_FACTS,
  SITE_INBOUND_EMAIL_FILES,
  SITE_INBOUND_EMAIL_PARTIES,
  SITE_INBOUND_FILE_COLUMNS,
} from '@/constants/site-inbound'
import { SITE_INBOUND_EMAIL_HTML, SITE_INBOUND_EMAIL_SUBJECT } from '@/constants/site-inbound-mail'
import { EnvelopeSimpleOpen } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { PropertyList } from '@repo/ui/components/property-list'
import { useMemo } from 'react'

export function SiteInboundEmail() {
  const siteInboundFileColumns = useMemo(() => SITE_INBOUND_FILE_COLUMNS(), [])
  return (
    <SiteWindow
      label={m['site.inbound.emailWindow']()}
      title={
        <>
          <EnvelopeSimpleOpen aria-hidden className="text-muted-foreground size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{SITE_INBOUND_EMAIL_SUBJECT}</span>
        </>
      }
    >
      <div className="grid gap-4 p-5">
        <PropertyList columns={1} className="gap-y-4" items={SITE_INBOUND_EMAIL_PARTIES()} />
        <PropertyList columns={2} className="gap-y-4" items={SITE_INBOUND_EMAIL_FACTS()} />
        <DashboardReceivedFilesTable
          files={SITE_INBOUND_EMAIL_FILES}
          loading={false}
          asking={null}
          onDownload={() => undefined}
          columns={siteInboundFileColumns}
        />
        <div className="mt-1 overflow-hidden rounded-xl border">
          <EmailBodyFrame
            html={SITE_INBOUND_EMAIL_HTML}
            title={m['site.inbound.emailTitle']()}
          />
        </div>
      </div>
    </SiteWindow>
  )
}
