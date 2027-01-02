import { STUDIO_ICON_ACTION_CLASS } from '@repo/ui/constants/shell'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { DashboardDesignConvertDialog } from '@/components/dashboard/dashboard-design-convert-dialog'
import { DashboardDesignConvertItem } from '@/components/dashboard/dashboard-design-convert-item'
import { DashboardDesignUndo } from '@/components/dashboard/dashboard-design-undo'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardTemplateVersions } from '@/components/dashboard/dashboard-template-versions'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import {
  DASHBOARD_DESIGN_TO_BLOCKS,
  DASHBOARD_TEMPLATE_CONVERT_COPY,
} from '@/constants/dashboard-design-studio'
import { dashboardAddresses } from '@/constants/dashboard-lists'
import {
  DASHBOARD_STUDIO_DELETE,
  DASHBOARD_STUDIO_DUPLICATE,
  DASHBOARD_STUDIO_MORE_LABEL,
  DASHBOARD_STUDIO_SAVE_FAILED_HINT,
  DASHBOARD_STUDIO_SAVE_HINT,
  DASHBOARD_STUDIO_TEST,
  DASHBOARD_STUDIO_TEST_FAILED_TITLE,
  DASHBOARD_STUDIO_TEST_SENT_TITLE,
  DASHBOARD_STUDIO_TEST_TITLE,
  DASHBOARD_TEMPLATE_DELETED_DETAIL,
  DASHBOARD_TEMPLATE_DELETED_TITLE,
  DASHBOARD_TEMPLATE_DELETE_ACTION,
  DASHBOARD_TEMPLATE_DELETE_DESCRIPTION,
  DASHBOARD_TEMPLATE_DELETE_FAILED_TITLE,
  DASHBOARD_TEMPLATE_DUPLICATED_DETAIL,
  DASHBOARD_TEMPLATE_DUPLICATED_TITLE,
  DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE,
  DASHBOARD_TEMPLATE_PUBLISH,
  DASHBOARD_TEMPLATE_PUBLISHED_HINT,
  DASHBOARD_TEMPLATE_PUBLISHED_TITLE,
  DASHBOARD_TEMPLATE_PUBLISH_FAILED_TITLE,
  DASHBOARD_TEMPLATE_PUBLISH_HINT,
  DASHBOARD_TEMPLATE_RESTORED_TITLE,
  DASHBOARD_TEMPLATE_RESTORE_FAILED_TITLE,
  DASHBOARD_TEMPLATE_TEST_DESCRIPTION,
  DASHBOARD_TEMPLATE_VERSIONS,
  studioTestSentDetail,
  templateDeleteTitle,
  templateRestoredDetail,
} from '@/constants/dashboard-studio'
import { useDashboardSavedFirst } from '@/hooks/use-dashboard-saved-first'
import { useDashboardWorkspace } from '@/hooks/use-dashboard-workspace'
import { designFromHtml, designTurnedToast } from '@/lib/dashboard-design-studio'
import { studioBodyProblem, studioTestFields, templateDraftProblem } from '@/lib/dashboard-studio'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import type { DashboardTemplateActionsProps } from '@/types/interfaces/dashboard-studio'
import {
  ClockCounterClockwise,
  CloudArrowUp,
  Copy,
  Flask,
  SquaresFour,
  Trash,
} from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { toast } from '@repo/ui/lib/toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'

export function DashboardTemplateActions({
  template,
  editor,
  design,
  starting = false,
}: DashboardTemplateActionsProps) {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const workspace = useDashboardWorkspace()
  const { working, held, after } = useDashboardSavedFirst(editor)
  const [testing, setTesting] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [versioning, setVersioning] = useState(false)
  const [converting, setConverting] = useState(false)
  const id = template.id
  const failed = editor.state === SAVE_INDICATOR_STATES.FAILED
  const problem = editor.draft ? templateDraftProblem(editor.draft) : null
  const unchanged =
    Boolean(template.publishedAt) &&
    !template.changed &&
    editor.state === SAVE_INDICATOR_STATES.SAVED
  const lists = () => {
    void queryClient.invalidateQueries(api.templates.list.queryFilter())
  }

  const publish = useMutation(
    api.templates.publish.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.templates.get.queryKey({ id }), answer)
        void queryClient.invalidateQueries(api.templates.versions.queryFilter({ id }))
        lists()
        toast.success(DASHBOARD_TEMPLATE_PUBLISHED_TITLE(), {
          description: DASHBOARD_TEMPLATE_PUBLISH_HINT(),
        })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_PUBLISH_FAILED_TITLE()),
    }),
  )
  const test = useMutation(
    api.templates.test.mutationOptions({
      onSuccess: (email) => {
        toast.success(DASHBOARD_STUDIO_TEST_SENT_TITLE(), {
          description: studioTestSentDetail(email.to),
        })
      },
      onError: dashboardFailed(DASHBOARD_STUDIO_TEST_FAILED_TITLE()),
    }),
  )
  const restore = useMutation(
    api.templates.restore.mutationOptions({
      onSuccess: (answer, input) => {
        queryClient.setQueryData(api.templates.get.queryKey({ id }), answer)
        lists()
        setVersioning(false)
        toast.success(DASHBOARD_TEMPLATE_RESTORED_TITLE(), {
          description: templateRestoredDetail(input.version),
        })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_RESTORE_FAILED_TITLE()),
    }),
  )
  const duplicate = useMutation(
    api.templates.duplicate.mutationOptions({
      onSuccess: (copy) => {
        lists()
        toast.success(DASHBOARD_TEMPLATE_DUPLICATED_TITLE(), {
          description: DASHBOARD_TEMPLATE_DUPLICATED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.TEMPLATE, copy.id), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const built = template.design !== null
  const convert = useMutation(
    api.templates.update.mutationOptions({
      onSuccess: (answer) => {
        queryClient.setQueryData(api.templates.get.queryKey({ id }), answer)
        lists()
        setConverting(false)
        designTurnedToast(answer.design, DASHBOARD_TEMPLATE_CONVERT_COPY)
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_CONVERT_COPY.failedTitle()),
    }),
  )
  const remove = useMutation(
    api.templates.remove.mutationOptions({
      onSuccess: () => {
        lists()
        toast.success(DASHBOARD_TEMPLATE_DELETED_TITLE(), {
          description: DASHBOARD_TEMPLATE_DELETED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.TEMPLATES), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_DELETE_FAILED_TITLE()),
    }),
  )

  return (
    <>
      {design ? <DashboardDesignUndo design={design} /> : null}
      <SaveIndicator
        state={editor.state}
        hint={failed ? DASHBOARD_STUDIO_SAVE_FAILED_HINT() : DASHBOARD_STUDIO_SAVE_HINT()}
        onRetry={() => void editor.flush()}
      />
      {built || starting ? null : (
        <Button
          type="button"
          size="sm"
          className={STUDIO_ICON_ACTION_CLASS}
          variant="outline"
          disabled={working || convert.isPending}
          onClick={() => setConverting(true)}
        >
          <SquaresFour />
          <span className="max-md:sr-only">{DASHBOARD_DESIGN_TO_BLOCKS()}</span>
        </Button>
      )}
      <SubmitButton
        type="button"
        size="sm"
        className={STUDIO_ICON_ACTION_CLASS}
        variant="outline"
        data-demo="test-template"
        blockedReason={problem ?? (editor.draft ? studioBodyProblem(editor.draft) : null)}
        onClick={() => setTesting(true)}
      >
        <Flask />
        <span className="max-sm:sr-only">{DASHBOARD_STUDIO_TEST()}</span>
      </SubmitButton>
      <SubmitButton
        type="button"
        size="sm"
        data-demo="publish-template"
        disabled={working || publish.isPending}
        blockedReason={problem ?? (unchanged ? DASHBOARD_TEMPLATE_PUBLISHED_HINT() : null)}
        hint={DASHBOARD_TEMPLATE_PUBLISH_HINT()}
        onClick={() =>
          void after(DASHBOARD_TEMPLATE_PUBLISH_FAILED_TITLE(), () => publish.mutateAsync({ id }))
        }
      >
        <CloudArrowUp />
        {DASHBOARD_TEMPLATE_PUBLISH()}
      </SubmitButton>
      <MoreMenu
        header
        iconOnly
        label={DASHBOARD_STUDIO_MORE_LABEL()}
        busy={duplicate.isPending || remove.isPending}
      >
        <MenuActionItem
          icon={ClockCounterClockwise}
          label={DASHBOARD_TEMPLATE_VERSIONS()}
          onSelect={() => setVersioning(true)}
        />
        <MenuActionItem
          icon={Copy}
          label={DASHBOARD_STUDIO_DUPLICATE()}
          onSelect={() =>
            void after(DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE(), () =>
              duplicate.mutateAsync({ id }),
            )
          }
        />
        <DashboardDesignConvertItem built={built} onSelect={() => setConverting(true)} />
        <DropdownMenuSeparator />
        <MenuActionItem
          icon={Trash}
          label={DASHBOARD_STUDIO_DELETE()}
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          onSelect={() => setRemoving(true)}
        />
      </MoreMenu>
      <DashboardCreateDialog
        open={testing}
        onOpenChange={setTesting}
        title={DASHBOARD_STUDIO_TEST_TITLE()}
        description={DASHBOARD_TEMPLATE_TEST_DESCRIPTION()}
        fields={studioTestFields(workspace.data?.viewer.email ?? '', !template.from.trim())}
        submitLabel={DASHBOARD_STUDIO_TEST()}
        onCreate={async (values) => {
          await held(DASHBOARD_STUDIO_TEST_FAILED_TITLE())
          await test.mutateAsync({
            id,
            to: dashboardAddresses(values.to) ?? [],
            ...(values.from ? { from: values.from } : {}),
          })
        }}
      />
      <DashboardTemplateVersions
        templateId={id}
        open={versioning}
        onOpenChange={setVersioning}
        busy={working || restore.isPending}
        onRestore={(version) =>
          void after(DASHBOARD_TEMPLATE_RESTORE_FAILED_TITLE(), () =>
            restore.mutateAsync({ id, version }),
          )
        }
      />
      <DashboardDesignConvertDialog
        open={converting}
        onOpenChange={setConverting}
        built={built}
        copy={DASHBOARD_TEMPLATE_CONVERT_COPY}
        busy={working || convert.isPending}
        onConfirm={() =>
          void after(DASHBOARD_TEMPLATE_CONVERT_COPY.failedTitle(), () =>
            convert.mutateAsync(
              built ? { id, design: null } : { id, design: designFromHtml(template.html) },
            ),
          )
        }
      />
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={templateDeleteTitle(template.name)}
        description={DASHBOARD_TEMPLATE_DELETE_DESCRIPTION()}
        actionLabel={DASHBOARD_TEMPLATE_DELETE_ACTION()}
        busy={remove.isPending}
        onConfirm={() => remove.mutate({ id })}
      />
    </>
  )
}
