import { DASHBOARD_EDITOR_SAVE_MS } from '@/constants/dashboard-automation-editor'
import { DASHBOARD_MISSING_CODE } from '@/constants/dashboard-gate'
import { DASHBOARD_LETTER_RETRY_MS } from '@/constants/dashboard-letter'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { letterKeeper } from '@/lib/dashboard-letter-keeper'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardLetterState } from '@/types/interfaces/dashboard-composer'
import type { DashboardApiDraft } from '@/types/types/dashboard-api'
import type { DashboardLetterOptions } from '@/types/types/dashboard-composer'
import { errorCode } from '@repo/client/lib/query-errors'
import { useDashboard, useDashboardClient } from '@repo/client/providers/dashboard-provider'
import { m } from '@repo/messages/paraglide/messages'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { toast } from '@repo/ui/lib/toast'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, useSyncExternalStore } from 'react'

export function useDashboardLetter({
  inbox,
  start,
  onDraft,
  onFilesLost,
}: DashboardLetterOptions): DashboardLetterState {
  const api = useDashboard()
  const client = useDashboardClient()
  const queryClient = useQueryClient()

  const kept = useLatestCallback(async (draft: DashboardApiDraft): Promise<void> => {
    const queryKey = api.drafts.get.queryKey({ id: draft.id })
    await queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData(queryKey, draft)
    void queryClient.invalidateQueries(api.drafts.list.pathFilter())
  })
  const begun = useLatestCallback(async (draft: DashboardApiDraft): Promise<void> => {
    await kept(draft)
    onDraft?.(draft.id)
    void queryClient.invalidateQueries(api.threads.pathFilter())
    void queryClient.invalidateQueries(api.inboxes.pathFilter())
  })
  const filesLost = useLatestCallback(onFilesLost)

  const [keeper] = useState(() =>
    letterKeeper({
      inboxId: inbox.id,
      start,
      pauseMs: DASHBOARD_EDITOR_SAVE_MS,
      retryMs: DASHBOARD_LETTER_RETRY_MS,
      calls: {
        create: (input) => client.drafts.create.mutate(input),
        update: (input) => client.drafts.update.mutate(input),
        read: (id) => client.drafts.get.query({ id }),
        send: (input) => client.drafts.send.mutate(input),
      },
      news: {
        filesLost,
        begun: (draft) => void begun(draft),
        kept: (draft) => void kept(draft),
        failed: (title, error) => dashboardFailed(title)(error),
        filesLeft: (names) => {
          toast.error(m['dashboard.composer.filesLeft'](), {
            description: m['dashboard.composer.filesLeftLine']({ names: names.join(', ') }),
          })
        },
        filesUnread: (names) => {
          toast.error(m['dashboard.composer.fileNotAdded'](), {
            description: m['dashboard.composer.fileUnread']({ names: names.join(', ') }),
          })
        },
        changed: () => {
          toast.error(m['dashboard.composer.notSent'](), {
            description: m['dashboard.composer.justChanged'](),
          })
        },
        alone: () => {
          toast.success(m['dashboard.composer.alone'](), {
            description: m['dashboard.composer.aloneLine'](),
          })
        },
      },
    }),
  )
  const view = useSyncExternalStore(keeper.subscribe, keeper.view)
  const draftId = view.draft?.id ?? null
  const remote = useQuery(
    api.drafts.get.queryOptions(
      { id: draftId ?? '' },
      { enabled: draftId !== null, refetchInterval: DASHBOARD_LIVE_MS.STEADY },
    ),
  )
  const { data } = remote
  const gone = remote.isError && errorCode(remote.error) === DASHBOARD_MISSING_CODE

  useEffect(() => {
    if (start.people) keeper.join(start.people)
  }, [keeper, start.people])

  useEffect(() => {
    if (data) keeper.seen(data)
  }, [keeper, data])

  useEffect(() => {
    if (gone && draftId) keeper.vanished(draftId)
  }, [keeper, gone, draftId])

  useEffect(() => () => void keeper.save(), [keeper])

  return { keeper, view }
}
