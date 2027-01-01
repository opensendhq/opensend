import {
  DASHBOARD_SERVER_SENDING_POLICY_CAPTION,
  DASHBOARD_SERVER_SENDING_POLICY_COPY,
  DASHBOARD_SERVER_SENDING_POLICY_NEEDS,
  DASHBOARD_SERVER_SENDING_POLICY_OPEN,
} from '@/constants/dashboard-server'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { AMAZON_SES_POLICY_TEXT, AMAZON_SES_USERS_URL } from '@repo/api/constants/amazon-ses-names'
import { Button } from '@repo/ui/components/button'
import { CodeFigure } from '@repo/ui/components/code-figure'
import { CopyButton } from '@repo/ui/components/copy-button'

export function DashboardServerSendingPolicy() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground min-w-0 flex-1 basis-56 text-xs">
          {DASHBOARD_SERVER_SENDING_POLICY_NEEDS()}
        </p>
        <Button asChild size="sm" variant="outline">
          <a
            href={AMAZON_SES_USERS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline"
          >
            {DASHBOARD_SERVER_SENDING_POLICY_OPEN()}
            <ArrowSquareOut />
          </a>
        </Button>
      </div>
      <CodeFigure
        fold
        language="json"
        code={AMAZON_SES_POLICY_TEXT}
        caption={DASHBOARD_SERVER_SENDING_POLICY_CAPTION()}
        actions={
          <CopyButton
            reveal={false}
            value={AMAZON_SES_POLICY_TEXT}
            label={DASHBOARD_SERVER_SENDING_POLICY_COPY()}
          />
        }
      />
    </div>
  )
}
