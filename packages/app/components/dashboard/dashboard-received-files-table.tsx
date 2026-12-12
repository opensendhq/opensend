import {
  DASHBOARD_RECEIVED_FILE_DOWNLOAD,
  DASHBOARD_RECEIVED_FILES_DESCRIPTION,
  DASHBOARD_RECEIVED_FILES_EMPTY,
  DASHBOARD_RECEIVED_FILES_TITLE,
  dashboardReceivedFileDownload,
} from '@/constants/dashboard-mail-copy'
import {
  DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH,
  DASHBOARD_RECEIVED_FILE_COLUMNS,
} from '@/constants/dashboard-received-files'
import type { DashboardReceivedFilesTableProps } from '@/types/interfaces/dashboard'
import { DownloadSimple } from '@phosphor-icons/react'
import { DASHBOARD_INBOUND_FILE_STATES } from '@repo/api/constants/dashboard-inbound'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { DATA_CELL_KINDS } from '@repo/ui/constants/ui'

export function DashboardReceivedFilesTable({
  files,
  loading,
  asking,
  onDownload,
  columns = DASHBOARD_RECEIVED_FILE_COLUMNS,
}: DashboardReceivedFilesTableProps) {
  return (
    <div data-demo="received-files">
      <SectionHeading
        title={DASHBOARD_RECEIVED_FILES_TITLE}
        description={DASHBOARD_RECEIVED_FILES_DESCRIPTION}
      />
      <DataTable
        items={files}
        columns={[
          ...columns,
          {
            id: 'actions',
            header: '',
            headerLabel: 'Actions',
            kind: DATA_CELL_KINDS.CONTROL,
            width: DASHBOARD_RECEIVED_FILE_ACTIONS_WIDTH,
            cell: (row) =>
              row.state === DASHBOARD_INBOUND_FILE_STATES.STORED ? (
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
                  {DASHBOARD_RECEIVED_FILE_DOWNLOAD}
                </Button>
              ) : null,
          },
        ]}
        itemKey={(row) => row.id}
        isLoading={loading}
        empty={{ title: DASHBOARD_RECEIVED_FILES_EMPTY }}
      />
    </div>
  )
}
