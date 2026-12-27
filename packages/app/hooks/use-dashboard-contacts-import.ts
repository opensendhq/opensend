import {
  DASHBOARD_CONTACTS_IMPORT_IDLE,
  DASHBOARD_CONTACTS_IMPORT_NOT_TRIED,
  DASHBOARD_CONTACTS_IMPORT_PHASES,
  DASHBOARD_CONTACTS_IMPORT_WORKERS,
} from '@/constants/dashboard-contacts-import'
import { dashboardFailureText } from '@/lib/dashboard-toasts'
import type {
  DashboardContactsImporter,
  DashboardContactsImportJob,
  DashboardContactsImportState,
} from '@/types/interfaces/dashboard-contacts-import'
import { DASHBOARD_REFUSAL_DETAILS } from '@repo/api/constants/dashboard-refusals'
import { DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import { chosenWorkspace } from '@repo/client/lib/dashboard-workspace'
import { errorData } from '@repo/client/lib/query-errors'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

export function useDashboardContactsImport(): DashboardContactsImporter {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const create = useMutation(api.contacts.create.mutationOptions())
  const join = useMutation(api.audiences.join.mutationOptions())
  const [state, setState] = useState<DashboardContactsImportState>(DASHBOARD_CONTACTS_IMPORT_IDLE)
  const stopped = useRef(false)

  const run = async (job: DashboardContactsImportJob) => {
    stopped.current = false
    const workspace = chosenWorkspace()
    const going = (): boolean => !stopped.current && chosenWorkspace() === workspace
    const queue = [...job.plan.drafts]
    const tally: DashboardContactsImportState = {
      ...DASHBOARD_CONTACTS_IMPORT_IDLE,
      phase: DASHBOARD_CONTACTS_IMPORT_PHASES.RUNNING,
      refused: [...job.plan.skipped],
    }
    setState({ ...tally })

    const worker = async () => {
      for (let draft = going() && queue.shift(); draft; draft = going() && queue.shift()) {
        const refuse = (error: unknown) =>
          tally.refused.push({
            row: draft.row,
            email: draft.email,
            reason: dashboardFailureText(error),
          })
        try {
          await create.mutateAsync({
            email: draft.email,
            firstName: draft.firstName,
            lastName: draft.lastName,
            properties: Object.keys(draft.properties).length > 0 ? draft.properties : undefined,
            audienceIds: job.audienceId ? [job.audienceId] : undefined,
          })
          tally.added += 1
        } catch (error) {
          const key = errorData(error)?.messageKey
          if (key === DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.CONTACT_TAKEN].messageKey) {
            if (job.audienceId) {
              try {
                await join.mutateAsync({ id: job.audienceId, contact: draft.email })
                tally.joined += 1
              } catch (joining) {
                refuse(joining)
              }
            } else {
              tally.known += 1
            }
          } else {
            refuse(error)
            if (key === DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.CONTACT_LIMIT].messageKey) {
              tally.halted = dashboardFailureText(error)
              stopped.current = true
            }
          }
        }
        tally.done += 1
        setState({ ...tally, refused: [...tally.refused] })
      }
    }

    await Promise.all(Array.from({ length: DASHBOARD_CONTACTS_IMPORT_WORKERS }, worker))
    const reason = tally.halted ?? DASHBOARD_CONTACTS_IMPORT_NOT_TRIED()
    const untried = queue.map(({ row, email }) => ({ row, email, reason }))
    setState({
      ...tally,
      refused: [...tally.refused, ...untried],
      phase: DASHBOARD_CONTACTS_IMPORT_PHASES.DONE,
    })
    void queryClient.invalidateQueries(api.contacts.pathFilter())
    void queryClient.invalidateQueries(api.audiences.pathFilter())
    void queryClient.invalidateQueries(api.workspace.pathFilter())
  }

  return {
    state,
    run,
    stop: () => {
      stopped.current = true
    },
    reset: () => setState(DASHBOARD_CONTACTS_IMPORT_IDLE),
  }
}
