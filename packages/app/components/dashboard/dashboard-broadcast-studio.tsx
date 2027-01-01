import {
  DASHBOARD_BROADCAST_BACK,
  DASHBOARD_BROADCAST_BACK_HINT,
  DASHBOARD_BROADCAST_RENAME,
  DASHBOARD_BROADCAST_SAVE_FAILED_TITLE,
  DASHBOARD_BROADCAST_STUDIO_LABEL,
  DASHBOARD_STUDIO_SAVE_HOTKEY,
  broadcastGoesTo,
} from '@/constants/dashboard-studio'
import type {
  DashboardBroadcastDraft,
  DashboardBroadcastStudioProps,
} from '@/types/interfaces/dashboard-studio'
import {
  DASHBOARD_EDITOR_NOTICE_CLASS,
  DASHBOARD_EDITOR_SKELETON_CLASS,
} from '@/constants/dashboard-automation-editor'
import { useDashboardBroadcastRefuser } from '@/hooks/use-dashboard-broadcast-refuser'
import { DashboardBroadcastWaiting } from '@/components/dashboard/dashboard-broadcast-waiting'
import { DashboardBroadcastActions } from '@/components/dashboard/dashboard-broadcast-actions'
import { DashboardBroadcastDesign } from '@/components/dashboard/dashboard-broadcast-design'
import { DashboardBroadcastForm } from '@/components/dashboard/dashboard-broadcast-form'
import { DashboardBroadcastsOff } from '@/components/dashboard/dashboard-broadcasts-off'
import { dashboardBroadcastLook } from '@/constants/dashboard-broadcast-lists'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import { useDashboardStudioDesign } from '@/hooks/use-dashboard-studio-design'
import { broadcastDraftOf, broadcastInputOf } from '@/lib/dashboard-studio'
import { broadcastWaits } from '@/lib/dashboard-broadcast-rows'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardAutosave } from '@/hooks/use-dashboard-autosave'
import { StudioTitle } from '@repo/ui/components/shell/studio-title'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { dashboardGoKeys } from '@/constants/dashboard-commands'
import { Studio } from '@repo/ui/components/shell/studio'
import { dashboardMoment } from '@/lib/dashboard-format'
import { Skeleton } from '@repo/ui/components/skeleton'
import { Badge } from '@repo/ui/components/badge'
import { useHotkeys } from 'react-hotkeys-hook'

export function DashboardBroadcastStudio({ broadcast, audiences }: DashboardBroadcastStudioProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const id = broadcast.id
  const update = useMutation(api.broadcasts.update.mutationOptions())
  const editor = useDashboardAutosave<DashboardBroadcastDraft>({
    saved: broadcastDraftOf(broadcast),
    failedTitle: DASHBOARD_BROADCAST_SAVE_FAILED_TITLE(),
    save: async (draft) => {
      const answer = await update.mutateAsync(broadcastInputOf(id, draft))
      void queryClient.cancelQueries(api.broadcasts.get.queryFilter({ id }))
      queryClient.setQueryData(api.broadcasts.get.queryKey({ id }), answer)
      void queryClient.invalidateQueries(api.broadcasts.list.queryFilter())
      return broadcastDraftOf(answer)
    },
  })
  const design = useDashboardStudioDesign(editor)
  const refuser = useDashboardBroadcastRefuser()

  useHotkeys(DASHBOARD_STUDIO_SAVE_HOTKEY, () => void editor.flush(), {
    enableOnFormTags: true,
    preventDefault: true,
  })

  const draft = editor.draft
  const { pausedDetail, pausedReason } = broadcast
  const look = dashboardBroadcastLook(broadcast.status, pausedReason)
  const recipients = broadcastGoesTo(broadcast.recipients, broadcast.audienceName)
  const set = (change: Partial<DashboardBroadcastDraft>) => {
    const current = editor.read()
    if (current) editor.change({ ...current, ...change })
  }

  return (
    <Studio
      label={DASHBOARD_BROADCAST_STUDIO_LABEL()}
      back={{
        href: dashboardPath(DASHBOARD_SCREENS.BROADCASTS),
        label: DASHBOARD_BROADCAST_BACK(),
        hint: DASHBOARD_BROADCAST_BACK_HINT(),
        keys: dashboardGoKeys(DASHBOARD_SCREENS.BROADCASTS),
      }}
      title={
        <StudioTitle
          value={draft?.name || broadcast.name}
          label={DASHBOARD_BROADCAST_RENAME()}
          maxLength={DASHBOARD_NAME_MAX}
          onRename={draft ? (name) => set({ name }) : undefined}
        />
      }
      meta={
        <>
          <Badge variant={look.badge}>{look.label}</Badge>
          {broadcast.status === DASHBOARD_BROADCAST_STATUSES.SCHEDULED && broadcast.scheduledAt ? (
            <span className="text-muted-foreground text-caption truncate">
              {dashboardMoment(broadcast.scheduledAt)}
            </span>
          ) : null}
        </>
      }
      actions={
        <DashboardBroadcastActions
          broadcast={broadcast}
          editor={editor}
          design={draft?.design ? design : undefined}
        />
      }
    >
      {refuser === null ? null : (
        <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
          <DashboardBroadcastsOff name={refuser} />
        </div>
      )}
      {pausedReason && broadcastWaits(broadcast, refuser) ? (
        <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
          <DashboardBroadcastWaiting reason={pausedReason} detail={pausedDetail} />
        </div>
      ) : null}
      {draft?.design ? (
        <DashboardBroadcastDesign
          broadcast={broadcast}
          draft={draft}
          design={draft.design}
          editor={design}
          audiences={audiences}
          recipients={recipients}
          onChange={set}
          onSubmit={() => void editor.flush()}
        />
      ) : draft ? (
        <DashboardBroadcastForm
          draft={draft}
          audiences={audiences}
          recipients={recipients}
          onChange={set}
          onSubmit={() => void editor.flush()}
        />
      ) : (
        <Skeleton className={DASHBOARD_EDITOR_SKELETON_CLASS} />
      )}
    </Studio>
  )
}
