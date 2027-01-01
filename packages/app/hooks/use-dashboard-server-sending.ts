import {
  DASHBOARD_SERVER_SENDING_DROPS_LISTS,
  DASHBOARD_SERVER_SENDING_FAILED,
  DASHBOARD_SERVER_SENDING_KEPT_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_MAY_DROP_LISTS,
  DASHBOARD_SERVER_SENDING_NO_ENGINE,
  DASHBOARD_SERVER_SENDING_NOTHING_TYPED,
  DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_SAVED_TITLE,
  DASHBOARD_SERVER_SENDING_SECRETS,
  dashboardServerSendingLocked,
} from '@/constants/dashboard-server'
import { useDashboardServer } from '@/hooks/use-dashboard-server'
import { useDashboardServerInspect } from '@/hooks/use-dashboard-server-inspect'
import {
  dashboardListsAtRisk,
  dashboardListsDropped,
  dashboardServerKeyUnread,
} from '@/lib/dashboard-server-way'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type {
  DashboardServerSendingProps,
  DashboardServerSendingState,
  DashboardServerSendingTyped,
} from '@/types/interfaces/dashboard-server'
import type { DashboardServerSendingBlocked } from '@/types/types/dashboard-server'
import { DASHBOARD_ERROR_KEYS } from '@repo/api/constants/dashboard'
import {
  DASHBOARD_SERVER_KEY_UNFIT,
  DASHBOARD_SERVER_SENDINGS,
} from '@repo/api/constants/dashboard-host'
import { DASHBOARD_ERROR_CODES } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import type { DashboardServerSending } from '@repo/api/types/types/dashboard-host'
import { errorData, keyedMessage } from '@repo/client/lib/query-errors'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

export function useDashboardServerSending({
  initial,
  onSaved,
}: DashboardServerSendingProps): DashboardServerSendingState {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const owner = useDashboardServer().data?.owner === true
  const read = useDashboardServerInspect()
  const [picked, setPicked] = useState<DashboardServerSending | null>(null)
  const [written, setWritten] = useState<Partial<DashboardServerSendingTyped>>({})
  const [problem, setProblem] = useState('')
  const [refusals, setRefusals] = useState(0)
  const data = read.data
  const way =
    picked ?? data?.way ?? initial ?? data?.running ?? DASHBOARD_SERVER_SENDINGS.PLATFORM
  const secret = DASHBOARD_SERVER_SENDING_SECRETS[way] ?? null
  const typed: DashboardServerSendingTyped = {
    ...DASHBOARD_SERVER_SENDING_NOTHING_TYPED,
    region: data?.amazonSesRegion ?? '',
    ...written,
  }

  const refuse = (told: string) => {
    setProblem(told)
    setRefusals((count) => count + 1)
  }

  const update = useMutation(
    api.server.update.mutationOptions({
      onSuccess: () => {
        setWritten({})
        setPicked(null)
        void queryClient.invalidateQueries()
        toast.success(DASHBOARD_SERVER_SENDING_SAVED_TITLE(), {
          description: data?.domains
            ? DASHBOARD_SERVER_SENDING_KEPT_DESCRIPTION()
            : DASHBOARD_SERVER_SENDING_SAVED_DESCRIPTION(),
        })
        onSaved?.()
      },
      onError: (error, sent) => {
        const tried = sent.sending ? DASHBOARD_SERVER_SENDING_SECRETS[sent.sending] : undefined
        const told = errorData(error)?.messageKey
        const unfit = told === DASHBOARD_SERVER_KEY_UNFIT
        const invalid = told === DASHBOARD_ERROR_KEYS[DASHBOARD_ERROR_CODES.VALIDATION_ERROR]
        if (tried && sent[tried.field] && (unfit || invalid)) {
          refuse((unfit && keyedMessage(error)) || tried.refused())
          return
        }
        dashboardFailed(DASHBOARD_SERVER_SENDING_FAILED())(error)
      },
    }),
  )

  const domains = data?.domains ?? 0
  const locked = data && data.running !== null && domains > 0 ? data.running : null
  const blocked: DashboardServerSendingBlocked = {}
  if (data && !data.engine) blocked[DASHBOARD_SERVER_SENDINGS.ENGINE] = DASHBOARD_SERVER_SENDING_NO_ENGINE()
  for (const other of valuesOf(DASHBOARD_SERVER_SENDINGS)) {
    if (data && locked && other !== locked) blocked[other] ??= dashboardServerSendingLocked(domains)
  }

  const mayDropLists = dashboardListsAtRisk(data, way, typed.accessKeyId)
  const listsWarning = dashboardListsDropped(data, way, typed.region)
    ? DASHBOARD_SERVER_SENDING_DROPS_LISTS()
    : mayDropLists
      ? DASHBOARD_SERVER_SENDING_MAY_DROP_LISTS()
      : null
  const untouched = Object.values(written).every((part) => part.trim() === '')
  const idle = !owner || !data || Boolean(blocked[way]) || (way === data.way && untouched)
  const saved = secret !== null && data !== undefined && secret.saved(data)
  const isUnread = dashboardServerKeyUnread(data)

  return {
    loading: read.isPending,
    failed: read.isError && !data,
    retry: () => void read.refetch(),
    owner,
    data,
    way,
    secret,
    saved,
    isUnread,
    typed,
    problem,
    refusals,
    blocked,
    listsWarning,
    idle,
    saving: update.isPending,
    choose: (next) => {
      const chosen = valuesOf(DASHBOARD_SERVER_SENDINGS).find((entry) => entry === next)
      if (!chosen || blocked[chosen]) return
      setPicked(chosen)
      setWritten({})
      setProblem('')
    },
    type: (part) => {
      setWritten((before) => ({ ...before, ...part }))
      setProblem('')
    },
    save: () => {
      if (idle || update.isPending || !data) return
      const sent = secret?.sent({
        key: typed.key.trim(),
        accessKeyId: typed.accessKeyId.trim(),
        region: typed.region,
      })
      if (secret && !sent && !(saved && untouched)) {
        refuse(secret.missing())
        return
      }
      update.mutate({ sending: way, ...sent })
    },
  }
}
