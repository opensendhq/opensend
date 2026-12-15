import {
  DASHBOARD_SERVER_SENDING_FAILED,
  DASHBOARD_SERVER_SENDING_KEY_MISSING,
  DASHBOARD_SERVER_SENDING_KEY_REFUSED,
  DASHBOARD_SERVER_SENDING_NO_ENGINE,
  DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_REFUSED,
  DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_SAVED_TITLE,
  dashboardServerSendingLocked,
} from '@/constants/dashboard-server'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardServerSendingProps,
  DashboardServerSendingState,
} from '@/types/interfaces/dashboard-server'
import { DASHBOARD_ERROR_KEYS } from '@repo/api/constants/dashboard'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { DASHBOARD_ERROR_CODES } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import { errorData } from '@repo/client/lib/query-errors'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function useDashboardServerSending({
  initial,
  onSaved,
}: DashboardServerSendingProps): DashboardServerSendingState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const owner = useDashboardServer().data?.owner === true
  const read = useQuery(api.server.inspect.queryOptions({}))
  const [picked, setPicked] = useState<DashboardServerSending | null>(null)
  const [key, setKey] = useState('')
  const [problem, setProblem] = useState('')
  const data = read.data
  const way =
    picked ?? data?.way ?? initial ?? data?.running ?? DASHBOARD_SERVER_SENDINGS.PLATFORM

  const update = useMutation(
    api.server.update.mutationOptions({
      onSuccess: () => {
        setKey('')
        setPicked(null)
        void queryClient.invalidateQueries()
        toast.success(DASHBOARD_SERVER_SENDING_SAVED_TITLE(), {
          description: DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION(),
        })
        onSaved?.()
      },
      onError: (error, sent) => {
        const invalid =
          errorData(error)?.messageKey === DASHBOARD_ERROR_KEYS[DASHBOARD_ERROR_CODES.VALIDATION_ERROR]
        if (invalid && sent.platformKey) {
          setProblem(DASHBOARD_SERVER_SENDING_KEY_REFUSED())
          return
        }
        if (invalid && sent.openEmailKey) {
          setProblem(DASHBOARD_SERVER_SENDING_OPEN_EMAIL_KEY_REFUSED())
          return
        }
        dashboardFailed(DASHBOARD_SERVER_SENDING_FAILED())(error)
      },
    }),
  )

  const domains = data?.domains ?? 0
  const locked = data && data.running !== null && domains > 0 ? data.running : null
  const blocked: Partial<Record<DashboardServerSending, string>> = {}
  if (data && !data.engine) blocked[DASHBOARD_SERVER_SENDINGS.ENGINE] = DASHBOARD_SERVER_SENDING_NO_ENGINE()
  for (const other of valuesOf(DASHBOARD_SERVER_SENDINGS)) {
    if (data && locked && other !== locked) blocked[other] ??= dashboardServerSendingLocked(domains)
  }

  const typed = key.trim()
  const idle = !owner || !data || Boolean(blocked[way]) || (way === data.way && !typed)
  const viaOpenEmail = way === DASHBOARD_SERVER_SENDINGS.OPENEMAIL
  const keyed = way === DASHBOARD_SERVER_SENDINGS.PLATFORM || viaOpenEmail
  const saved = viaOpenEmail ? data?.openEmailKey === true : data?.key === true

  return {
    loading: read.isPending,
    failed: read.isError && !data,
    retry: () => void read.refetch(),
    owner,
    data,
    way,
    keyed,
    saved,
    viaOpenEmail,
    key,
    problem,
    blocked,
    idle,
    saving: update.isPending,
    choose: (next) => {
      const chosen = valuesOf(DASHBOARD_SERVER_SENDINGS).find((entry) => entry === next)
      if (!chosen || blocked[chosen]) return
      setPicked(chosen)
      setKey('')
      setProblem('')
    },
    setKey: (next) => {
      setKey(next)
      setProblem('')
    },
    save: () => {
      if (idle || update.isPending || !data) return
      if (keyed && !typed && !saved) {
        setProblem(DASHBOARD_SERVER_SENDING_KEY_MISSING())
        return
      }
      const given = viaOpenEmail ? { openEmailKey: typed } : { platformKey: typed }
      update.mutate({ sending: way, ...(typed && keyed ? given : {}) })
    },
  }
}
