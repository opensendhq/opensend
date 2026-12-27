import {
  DASHBOARD_STUDIO_SAVE_HOTKEY,
  DASHBOARD_TEMPLATE_BACK,
  DASHBOARD_TEMPLATE_BACK_HINT,
  DASHBOARD_TEMPLATE_CHANGED,
  DASHBOARD_TEMPLATE_MISSING,
  DASHBOARD_TEMPLATE_RENAME,
  DASHBOARD_TEMPLATE_SAVE_FAILED_TITLE,
  DASHBOARD_TEMPLATE_STUDIO_LABEL,
} from '@/constants/dashboard-studio'
import type {
  DashboardTemplateDraft,
  DashboardTemplateScreenProps,
} from '@/types/interfaces/dashboard-studio'
import { DashboardTemplateActions } from '@/components/dashboard/dashboard-template-actions'
import { templateDraftOf, templateInputOf, templateUnwritten } from '@/lib/dashboard-studio'
import { DashboardTemplateDesign } from '@/components/dashboard/dashboard-template-design'
import { DASHBOARD_EDITOR_SKELETON_CLASS } from '@/constants/dashboard-automation-editor'
import { DashboardTemplateStart } from '@/components/dashboard/dashboard-template-start'
import { DashboardTemplateForm } from '@/components/dashboard/dashboard-template-form'
import { DASHBOARD_TEMPLATE_LOOKS } from '@/constants/dashboard-template-lists'
import { useDashboardStudioDesign } from '@/hooks/use-dashboard-studio-design'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardMissing } from '@/components/dashboard/dashboard-missing'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { useDashboardAutosave } from '@/hooks/use-dashboard-autosave'
import { StudioTitle } from '@repo/ui/components/shell/studio-title'
import { DASHBOARD_LOADING_TITLE } from '@/constants/dashboard-live'
import { DASHBOARD_NAME_MAX } from '@repo/api/constants/dashboard'
import { dashboardGoKeys } from '@/constants/dashboard-commands'
import { Studio } from '@repo/ui/components/shell/studio'
import { Skeleton } from '@repo/ui/components/skeleton'
import { Badge } from '@repo/ui/components/badge'
import { useHotkeys } from 'react-hotkeys-hook'
import { useState } from 'react'

export function DashboardTemplateScreen({ id }: DashboardTemplateScreenProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const template = useQuery(api.templates.get.queryOptions({ id }))
  const update = useMutation(api.templates.update.mutationOptions())
  const data = template.data
  const editor = useDashboardAutosave<DashboardTemplateDraft>({
    saved: data ? templateDraftOf(data) : undefined,
    failedTitle: DASHBOARD_TEMPLATE_SAVE_FAILED_TITLE(),
    save: async (draft) => {
      const answer = await update.mutateAsync(templateInputOf(id, draft))
      void queryClient.cancelQueries(api.templates.get.queryFilter({ id }))
      queryClient.setQueryData(api.templates.get.queryKey({ id }), answer)
      void queryClient.invalidateQueries(api.templates.list.queryFilter())
      return templateDraftOf(answer)
    },
  })

  const design = useDashboardStudioDesign(editor)
  const [writing, setWriting] = useState(false)

  useHotkeys(DASHBOARD_STUDIO_SAVE_HOTKEY, () => void editor.flush(), {
    enableOnFormTags: true,
    preventDefault: true,
  })

  if (template.isError && !data) {
    return (
      <DashboardMissing
        eyebrow={DASHBOARD_TEMPLATE_STUDIO_LABEL()}
        description={DASHBOARD_TEMPLATE_MISSING()}
        backHref={dashboardPath(DASHBOARD_SCREENS.TEMPLATES)}
        onRetry={() => void template.refetch()}
      />
    )
  }

  const draft = editor.draft
  const look = data ? DASHBOARD_TEMPLATE_LOOKS()[data.status] : null
  const pending = editor.state !== SAVE_INDICATOR_STATES.SAVED
  const starting = draft !== null && !writing && templateUnwritten(draft)
  const set = (change: Partial<DashboardTemplateDraft>) => {
    const current = editor.read()
    if (current) editor.change({ ...current, ...change })
  }

  return (
    <Studio
      label={DASHBOARD_TEMPLATE_STUDIO_LABEL()}
      back={{
        href: dashboardPath(DASHBOARD_SCREENS.TEMPLATES),
        label: DASHBOARD_TEMPLATE_BACK(),
        hint: DASHBOARD_TEMPLATE_BACK_HINT(),
        keys: dashboardGoKeys(DASHBOARD_SCREENS.TEMPLATES),
      }}
      title={
        <StudioTitle
          value={draft?.name || data?.name || DASHBOARD_LOADING_TITLE()}
          label={DASHBOARD_TEMPLATE_RENAME()}
          maxLength={DASHBOARD_NAME_MAX}
          onRename={draft ? (name) => set({ name }) : undefined}
        />
      }
      meta={
        <>
          {look ? <Badge variant={look.badge}>{look.label}</Badge> : null}
          {data?.publishedAt && (data.changed || pending) ? (
            <Badge variant="warning" className="whitespace-nowrap">
              {DASHBOARD_TEMPLATE_CHANGED()}
            </Badge>
          ) : null}
        </>
      }
      actions={
        data ? (
          <DashboardTemplateActions
            template={data}
            editor={editor}
            design={draft?.design ? design : undefined}
            starting={starting}
          />
        ) : null
      }
    >
      {data && draft?.design ? (
        <DashboardTemplateDesign
          template={data}
          draft={draft}
          design={draft.design}
          editor={design}
          onChange={set}
          onSubmit={() => void editor.flush()}
        />
      ) : draft && starting ? (
        <DashboardTemplateStart
          subject={draft.subject}
          onBlocks={(blocks) => set({ design: blocks })}
          onStarter={set}
          onWrite={() => setWriting(true)}
        />
      ) : draft ? (
        <DashboardTemplateForm draft={draft} onChange={set} onSubmit={() => void editor.flush()} />
      ) : (
        <Skeleton className={DASHBOARD_EDITOR_SKELETON_CLASS} />
      )}
    </Studio>
  )
}
