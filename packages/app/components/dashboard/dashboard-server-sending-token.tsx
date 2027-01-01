import {
  DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_NEEDS,
  DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_OPEN,
  DASHBOARD_SERVER_SENDING_PERMISSION_COLUMNS,
  DASHBOARD_SERVER_SENDING_PERMISSIONS,
} from '@/constants/dashboard-server'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { CLOUDFLARE_TOKENS_URL } from '@repo/api/constants/cloudflare-names'
import { Button } from '@repo/ui/components/button'
import { PropertyList } from '@repo/ui/components/property-list'

export function DashboardServerSendingToken() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground min-w-0 flex-1 basis-56 text-xs">
          {DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_NEEDS()}
        </p>
        <Button asChild size="sm" variant="outline">
          <a
            href={CLOUDFLARE_TOKENS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline"
          >
            {DASHBOARD_SERVER_SENDING_CLOUDFLARE_TOKEN_OPEN()}
            <ArrowSquareOut />
          </a>
        </Button>
      </div>
      <PropertyList
        items={DASHBOARD_SERVER_SENDING_PERMISSIONS()}
        columns={DASHBOARD_SERVER_SENDING_PERMISSION_COLUMNS}
      />
    </div>
  )
}
