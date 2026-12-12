import {
  DASHBOARD_TWO_FACTOR_CODES_COPIED,
  DASHBOARD_TWO_FACTOR_CODES_COPY,
  DASHBOARD_TWO_FACTOR_CODES_DOWNLOAD,
  DASHBOARD_TWO_FACTOR_CODES_FILE,
  DASHBOARD_TWO_FACTOR_CODES_FILE_TYPE,
  DASHBOARD_TWO_FACTOR_CODES_LIST_LABEL,
  DASHBOARD_TWO_FACTOR_CODES_NOTICE,
  dashboardBackupCodesText,
} from '@/constants/dashboard-two-factor'
import type { DashboardTwoFactorCodesProps } from '@/types/interfaces/dashboard-two-factor'
import { DownloadSimple, Info } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { CopyButton } from '@repo/ui/components/copy-button'
import { Notice } from '@repo/ui/components/notice'
import { saveFile } from '@repo/ui/lib/save-file'

export function DashboardTwoFactorCodes({ codes, account }: DashboardTwoFactorCodesProps) {
  const text = dashboardBackupCodesText(account, codes)

  return (
    <div className="grid gap-3">
      <ul
        aria-label={DASHBOARD_TWO_FACTOR_CODES_LIST_LABEL()}
        className="bg-muted/50 grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg border p-3 font-mono text-sm"
      >
        {codes.map((code) => (
          <li key={code} className="select-text">
            {code}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <CopyButton
          value={text}
          face="outline"
          copiedLabel={DASHBOARD_TWO_FACTOR_CODES_COPIED()}
        >
          {DASHBOARD_TWO_FACTOR_CODES_COPY()}
        </CopyButton>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() =>
            saveFile(
              new Blob([text], { type: DASHBOARD_TWO_FACTOR_CODES_FILE_TYPE }),
              DASHBOARD_TWO_FACTOR_CODES_FILE,
            )
          }
        >
          <DownloadSimple />
          {DASHBOARD_TWO_FACTOR_CODES_DOWNLOAD()}
        </Button>
      </div>
      <Notice tone="warn" icon={Info}>
        {DASHBOARD_TWO_FACTOR_CODES_NOTICE()}
      </Notice>
    </div>
  )
}
