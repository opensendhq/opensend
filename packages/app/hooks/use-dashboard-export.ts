import {
  DASHBOARD_EXPORT_EMPTY,
  DASHBOARD_EXPORT_EMPTY_NOTE,
  DASHBOARD_EXPORT_FAILED,
  DASHBOARD_EXPORT_SAVED,
  dashboardExportNote,
} from '@/constants/dashboard-export'
import {
  dashboardExportColumns,
  dashboardExportFile,
  dashboardExportRows,
} from '@/lib/dashboard-export'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardExport,
  DashboardExportPage,
  DashboardExportWindow,
} from '@/types/interfaces/dashboard-export'
import { saveCsv } from '@repo/ui/lib/csv'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function useDashboardExport(
  name: string,
  page: (window: DashboardExportWindow) => Promise<DashboardExportPage>,
): DashboardExport {
  const [busy, setBusy] = useState(false)

  const run = () => {
    if (busy) return
    setBusy(true)
    void dashboardExportRows(page)
      .then((rows) => {
        if (rows.length === 0) {
          toast.info(DASHBOARD_EXPORT_EMPTY(), { description: DASHBOARD_EXPORT_EMPTY_NOTE() })
          return
        }
        const file = dashboardExportFile(name, new Date())
        saveCsv(file, dashboardExportColumns(rows), rows)
        toast.success(DASHBOARD_EXPORT_SAVED(), {
          description: dashboardExportNote(rows.length, file),
        })
      })
      .catch(dashboardFailed(DASHBOARD_EXPORT_FAILED()))
      .finally(() => setBusy(false))
  }

  return { run, busy }
}
