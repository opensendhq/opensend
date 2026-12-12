import {
  DASHBOARD_RECEIVED_FILE_DOWNLOAD,
  DASHBOARD_RECEIVED_FILE_REMOVE,
  DASHBOARD_RECEIVED_FILES_DESCRIPTION,
  DASHBOARD_RECEIVED_FILES_EMPTY,
  DASHBOARD_RECEIVED_FILES_TITLE,
  dashboardReceivedFileDownload,
  dashboardReceivedFileRemove,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH,
  DASHBOARD_RECEIVED_FILE_COLUMNS,
  DASHBOARD_RECEIVED_FILE_REMOVABLE,
} from '@/constants/dashboard-received-files'
import type { DashboardReceivedFilesTableProps } from '@/types/interfaces/dashboard'
import { DownloadSimple, Trash } from '@phosphor-icons/react'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { Hint } from '@repo/ui/components/hint'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'

export function DashboardReceivedFilesTable({
  files,
  loading,
  asking,
  onDownload,
  onRemove,
  removing = false,
  columns = DASHBOARD_RECEIVED_FILE_COLUMNS(),
}: DashboardReceivedFilesTableProps) {
  return (
    <div data-demo="received-files">
      <SectionHeading
        title={DASHBOARD_RECEIVED_FILES_TITLE()}
        description={DASHBOARD_RECEIVED_FILES_DESCRIPTION()}
      />
      <DataTable
        items={files}
        columns={[
          ...columns,
          {
            id: 'actions',
            header: '',
            headerLabel: m['dashboard.receivedFilesTable.actions'](),
            kind: DATA_CELL_KINDS.CONTROL,
            width: DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH,
            cell: (row) => (
              <span className="flex items-center justify-end gap-1.5">
                {row.state === DASHBOARD_INBOUND_FILE_STATES.STORED ? (
                  <Button
                    type="button"
                    size="tiny"
                    variant="outline"
                    data-demo={`download-${row.id}`}
                    aria-label={dashboardReceivedFileDownload(row.name)}
                    isLoading={asking === row.id}
                    disabled={asking !== null}
                    onClick={() => onDownload(row)}
                  >
                    <DownloadSimple />
                    {DASHBOARD_RECEIVED_FILE_DOWNLOAD()}
                  </Button>
                ) : null}
                {onRemove && DASHBOARD_RECEIVED_FILE_REMOVABLE.includes(row.state) ? (
                  <Hint label={DASHBOARD_RECEIVED_FILE_REMOVE()}>
                    <Button
                      type="button"
                      size="tiny"
                      variant="ghost"
                      data-demo={`remove-${row.id}`}
                      aria-label={dashboardReceivedFileRemove(row.name)}
                      disabled={removing}
                      onClick={() => onRemove(row)}
                    >
                      <Trash />
                    </Button>
                  </Hint>
                ) : null}
              </span>
            ),
          },
        ]}
        itemKey={(row) => row.id}
        isLoading={loading}
        empty={{ title: DASHBOARD_RECEIVED_FILES_EMPTY() }}
      />
    </div>
  )
}
