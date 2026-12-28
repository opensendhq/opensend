import { DASHBOARD_THREAD_TAIL } from '@/constants/dashboard-threads'
import { threadPace } from '@/lib/dashboard-live'
import { emailToAnswer, threadEmailsShown } from '@/lib/dashboard-thread-emails'
import type { DashboardThreadEmailsState } from '@/types/interfaces/dashboard-thread'
import { DASHBOARD_THREAD_EMAILS_MAX } from '@repo/api/constants/dashboard-inboxes'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useQueries } from '@tanstack/react-query'
import { useState } from 'react'

export function useDashboardThreadEmails(
  id: string,
  total: number,
  whole: boolean,
): DashboardThreadEmailsState {
  const api = useDashboard()
  const [asked, setAsked] = useState(DASHBOARD_THREAD_TAIL)
  const wanted = whole ? total : Math.min(asked, total)
  const last = Math.max(0, Math.ceil(total / DASHBOARD_THREAD_EMAILS_MAX) - 1)
  const first = Math.min(last, Math.floor((total - wanted) / DASHBOARD_THREAD_EMAILS_MAX))
  const pages = useQueries({
    queries: Array.from({ length: last - first + 1 }, (_page, index) =>
      api.threads.emails.queryOptions(
        {
          id,
          limit: DASHBOARD_THREAD_EMAILS_MAX,
          offset: (first + index) * DASHBOARD_THREAD_EMAILS_MAX,
        },
        { refetchInterval: (query) => threadPace(query.state.data?.data) },
      ),
    ),
  })
  const loaded = pages.map(({ data }) => data?.data)
  const answers = loaded.some((page) => page !== undefined)
  const failed = pages.filter((page) => page.isError && page.data === undefined)
  const refetch = () => {
    for (const page of failed) void page.refetch()
  }

  return {
    ...threadEmailsShown(loaded, first, wanted),
    answered: emailToAnswer(loaded.flatMap((page) => page ?? [])),
    isPending: !answers && failed.length === 0,
    isLoading: pages.some((page) => page.data === undefined && page.isFetching),
    isWhole: loaded.every((page) => page !== undefined),
    isError: !answers && failed.length > 0,
    refetch,
    showEarlier: () => {
      refetch()
      setAsked(wanted + DASHBOARD_THREAD_EMAILS_MAX)
    },
  }
}
