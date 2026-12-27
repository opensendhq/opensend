import {
  DASHBOARD_CONTACTS_IMPORT_AUDIENCE_FIELD,
  DASHBOARD_CONTACTS_IMPORT_FILE_FIELD,
  DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES,
  DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES_NOTE,
  DASHBOARD_CONTACTS_IMPORT_NOTE,
  DASHBOARD_CONTACTS_IMPORT_READ,
  DASHBOARD_CONTACTS_IMPORT_TITLE,
  dashboardContactsImportFields,
} from '@/constants/dashboard-contacts-import'
import type {
  DashboardContactsImportJob,
  DashboardContactsImportProps,
} from '@/types/interfaces/dashboard-contacts-import'
import { DashboardContactsImportRun } from '@/components/dashboard/dashboard-contacts-import-run'
import type { DashboardCreateFiles, DashboardCreateValues } from '@/types/types/dashboard-lists'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { useDashboardContactsImport } from '@/hooks/use-dashboard-contacts-import'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { contactsImportPlan } from '@/lib/dashboard-contacts-import'
import { DASHBOARD_FIELD_NONE } from '@/constants/dashboard-lists'
import { ShownError } from '@repo/client/lib/shown-error'
import { useQueryClient } from '@tanstack/react-query'
import { parseCsv } from '@repo/ui/lib/csv'
import { toast } from '@repo/ui/lib/toast'
import { useState } from 'react'

export function DashboardContactsImport({
  open,
  onOpenChange,
  audienceId,
  audienceName,
  audiences,
}: DashboardContactsImportProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const importer = useDashboardContactsImport()
  const [job, setJob] = useState<DashboardContactsImportJob | null>(null)

  const read = async (values: DashboardCreateValues, files: DashboardCreateFiles) => {
    const file = files[DASHBOARD_CONTACTS_IMPORT_FILE_FIELD]?.[0]
    const properties = await queryClient.query(
      api.contactProperties.list.queryOptions({ limit: DASHBOARD_LIST_LIMIT }),
    )
    const plan = contactsImportPlan(parseCsv(file ? await file.text() : ''), properties.data)
    if (!plan.email || plan.drafts.length === 0) {
      toast.error(DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES(), {
        description: DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES_NOTE(),
      })
      throw new ShownError(DASHBOARD_CONTACTS_IMPORT_NO_ADDRESSES())
    }
    const picked = values[DASHBOARD_CONTACTS_IMPORT_AUDIENCE_FIELD]
    const chosen = audienceId ?? (picked && picked !== DASHBOARD_FIELD_NONE ? picked : null)
    importer.reset()
    setJob({
      plan,
      audienceId: chosen,
      audienceName:
        audienceName ?? audiences?.find((audience) => audience.id === chosen)?.name ?? null,
    })
  }

  return (
    <>
      <DashboardCreateDialog
        open={open}
        onOpenChange={onOpenChange}
        title={DASHBOARD_CONTACTS_IMPORT_TITLE()}
        description={DASHBOARD_CONTACTS_IMPORT_NOTE()}
        fields={dashboardContactsImportFields(audienceId ? undefined : audiences)}
        submitLabel={DASHBOARD_CONTACTS_IMPORT_READ()}
        onCreate={read}
      />
      <DashboardContactsImportRun job={job} importer={importer} onClose={() => setJob(null)} />
    </>
  )
}
