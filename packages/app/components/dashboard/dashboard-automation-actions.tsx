import { STUDIO_ICON_ACTION_CLASS } from '@repo/ui/constants/shell'
import {
  DASHBOARD_EDITOR_DELETED_DETAIL,
  DASHBOARD_EDITOR_DELETED_TITLE,
  DASHBOARD_EDITOR_DELETE_ACTION,
  DASHBOARD_EDITOR_DELETE_DESCRIPTION,
  DASHBOARD_EDITOR_DELETE_FAILED_TITLE,
  DASHBOARD_EDITOR_DUPLICATED_DETAIL,
  DASHBOARD_EDITOR_DUPLICATED_TITLE,
  DASHBOARD_EDITOR_DUPLICATE_FAILED_TITLE,
  DASHBOARD_EDITOR_ENROLLED_TITLE,
  DASHBOARD_EDITOR_ENROLL_FAILED_TITLE,
  DASHBOARD_EDITOR_MORE_LABEL,
  DASHBOARD_EDITOR_MORE_VERSIONS,
  DASHBOARD_EDITOR_BACKFILL_DESCRIPTION,
  DASHBOARD_EDITOR_BACKFILL_FAILED_TITLE,
  DASHBOARD_EDITOR_BACKFILL_NONE,
  DASHBOARD_EDITOR_BACKFILL_RUNNING_REASON,
  DASHBOARD_EDITOR_BACKFILL_STARTED_DETAIL,
  DASHBOARD_EDITOR_BACKFILL_STARTED_TITLE,
  DASHBOARD_EDITOR_BACKFILL_SUBMIT,
  DASHBOARD_EDITOR_BACKFILL_TITLE,
  DASHBOARD_EDITOR_MORE_BACKFILL,
  DASHBOARD_EDITOR_RESTORED_TITLE,
  DASHBOARD_EDITOR_RESTORE_FAILED_TITLE,
  editorRestoredDetail,
  DASHBOARD_EDITOR_PAUSED_TITLE,
  DASHBOARD_EDITOR_PAUSE_FAILED_TITLE,
  DASHBOARD_EDITOR_PUBLISHED_TITLE,
  DASHBOARD_EDITOR_PUBLISH_FAILED_TITLE,
  DASHBOARD_EDITOR_RESUMED_DETAIL,
  DASHBOARD_EDITOR_RESUMED_TITLE,
  DASHBOARD_EDITOR_RESUME_FAILED_TITLE,
  DASHBOARD_EDITOR_TEST_EMPTY_REASON,
  DASHBOARD_EDITOR_TEST_FAILED_TITLE,
  DASHBOARD_EDITOR_UNSAVED_REASON,
  editorDeleteTitle,
  editorEnrolledDetail,
  editorProblemHint,
  editorPublishedDetail,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_EDITOR_DATA_INVALID,
  DASHBOARD_EDITOR_DATA_INVALID_TITLE,
  DASHBOARD_EDITOR_ENROLL_DESCRIPTION,
  DASHBOARD_EDITOR_ENROLL_FIELDS,
  DASHBOARD_EDITOR_ENROLL_OFF,
  DASHBOARD_EDITOR_ENROLL_SUBMIT,
  DASHBOARD_EDITOR_ENROLL_TITLE,
  DASHBOARD_EDITOR_KEEP_PAUSED,
  DASHBOARD_EDITOR_MORE_DELETE,
  DASHBOARD_EDITOR_MORE_DUPLICATE,
  DASHBOARD_EDITOR_MORE_ENROLL,
  DASHBOARD_EDITOR_PAUSE,
  DASHBOARD_EDITOR_PAUSE_CHOICES,
  DASHBOARD_EDITOR_PUBLISH,
  DASHBOARD_EDITOR_PUBLISHED_HINT,
  DASHBOARD_EDITOR_PUBLISH_HINT,
  DASHBOARD_EDITOR_REDO_HOTKEY,
  DASHBOARD_EDITOR_RESUME,
  DASHBOARD_EDITOR_SAVE_FAILED_HINT,
  DASHBOARD_EDITOR_SAVE_HINT,
  DASHBOARD_EDITOR_TEST,
  DASHBOARD_EDITOR_UNDO_HOTKEY,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_BACKFILL_EVENTS,
  DASHBOARD_BACKFILL_STATUSES,
} from '@repo/api/constants/dashboard-automations'
import {
  ClockCounterClockwise,
  CloudArrowUp,
  Copy,
  Flask,
  Pause,
  Play,
  Trash,
  UserCirclePlus,
  UsersThree,
} from '@phosphor-icons/react'
import { DashboardAutomationPauseDialog } from '@/components/dashboard/dashboard-automation-pause-dialog'
import { DashboardAutomationTestDialog } from '@/components/dashboard/dashboard-automation-test-dialog'
import type { DashboardAutomationActionsProps } from '@/types/interfaces/dashboard-automation-editor'
import { DashboardAutomationVersions } from '@/components/dashboard/dashboard-automation-versions'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardCreateDialog } from '@/components/dashboard/dashboard-create-dialog'
import { useDashboardAutomationStore } from '@/hooks/use-dashboard-automation-store'
import { editorDataOf, editorStepTitle } from '@/lib/dashboard-automation-editor'
import { SAVE_INDICATOR_STATES } from '@repo/ui/constants/save-indicator'
import { DropdownMenuSeparator } from '@repo/ui/components/dropdown-menu'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { UndoRedoButtons } from '@repo/ui/components/undo-redo-buttons'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { DROPDOWN_MENU_ITEM_VARIANTS } from '@repo/ui/constants/ui'
import { SaveIndicator } from '@repo/ui/components/save-indicator'
import { automationWaits } from '@/lib/dashboard-automation-rows'
import { SubmitButton } from '@repo/ui/components/submit-button'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { Button } from '@repo/ui/components/button'
import { useHotkeys } from 'react-hotkeys-hook'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'
import { useMemo, useState } from 'react'

export function DashboardAutomationActions({
  automation,
  editor,
}: DashboardAutomationActionsProps) {
  const editorEnrollFields = useMemo(() => DASHBOARD_EDITOR_ENROLL_FIELDS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const store = useDashboardAutomationStore(automation.id)
  const [testing, setTesting] = useState(false)
  const [pausing, setPausing] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [history, setHistory] = useState(false)
  const [filling, setFilling] = useState(false)
  const [working, setWorking] = useState(false)
  const id = automation.id
  const steps = editor.draft?.steps ?? automation.steps
  const active = automation.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE
  const waits = automationWaits(automation)
  const paused = automation.status === DASHBOARD_AUTOMATION_STATUSES.PAUSED && !waits
  const failed = editor.save === SAVE_INDICATOR_STATES.FAILED
  const blocking = automation.problems.find((problem) => problem.blocking)
  const owner = steps.find((step) => step.id === blocking?.step)
  const unchanged =
    automation.version > 0 && !automation.changed && editor.save === SAVE_INDICATOR_STATES.SAVED
  const qualifies =
    automation.trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT &&
    DASHBOARD_BACKFILL_EVENTS.includes(automation.trigger.event ?? '')
  const backfillReason = !(active && automation.version > 0)
    ? DASHBOARD_EDITOR_ENROLL_OFF()
    : !qualifies
      ? DASHBOARD_EDITOR_BACKFILL_NONE()
      : automation.backfill?.status === DASHBOARD_BACKFILL_STATUSES.RUNNING
        ? DASHBOARD_EDITOR_BACKFILL_RUNNING_REASON()
        : null
  const lists = () => {
    void queryClient.invalidateQueries(api.automations.list.queryFilter())
  }

  const publish = useMutation(
    api.automations.publish.mutationOptions({
      onSuccess: (answer) => {
        store(answer)
        toast.success(DASHBOARD_EDITOR_PUBLISHED_TITLE(), {
          description: editorPublishedDetail(answer.version),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_PUBLISH_FAILED_TITLE()),
    }),
  )
  const pause = useMutation(
    api.automations.pause.mutationOptions({
      onSuccess: (answer, input) => {
        store(answer)
        setPausing(false)
        toast.success(DASHBOARD_EDITOR_PAUSED_TITLE(), {
          description:
            DASHBOARD_EDITOR_PAUSE_CHOICES.find(
              (choice) => choice.value === input.runs,
            )?.description() ?? DASHBOARD_EDITOR_PAUSE(),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_PAUSE_FAILED_TITLE()),
    }),
  )
  const resume = useMutation(
    api.automations.resume.mutationOptions({
      onSuccess: (answer) => {
        store(answer)
        toast.success(DASHBOARD_EDITOR_RESUMED_TITLE(), {
          description: DASHBOARD_EDITOR_RESUMED_DETAIL(),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_RESUME_FAILED_TITLE()),
    }),
  )
  const duplicate = useMutation(
    api.automations.duplicate.mutationOptions({
      onSuccess: (copy) => {
        lists()
        toast.success(DASHBOARD_EDITOR_DUPLICATED_TITLE(), {
          description: DASHBOARD_EDITOR_DUPLICATED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.AUTOMATION, copy.id), {
          viewTransition: true,
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const enroll = useMutation(
    api.automations.enroll.mutationOptions({
      onSuccess: (run) => {
        void queryClient.invalidateQueries(api.runs.list.queryFilter({ automationId: id }))
        void queryClient.invalidateQueries(api.automations.get.queryFilter({ id }))
        toast.success(DASHBOARD_EDITOR_ENROLLED_TITLE(), {
          description: editorEnrolledDetail(run.email),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_ENROLL_FAILED_TITLE()),
    }),
  )
  const backfill = useMutation(
    api.automations.backfill.mutationOptions({
      onSuccess: (answer) => {
        store(answer)
        toast.success(DASHBOARD_EDITOR_BACKFILL_STARTED_TITLE(), {
          description: DASHBOARD_EDITOR_BACKFILL_STARTED_DETAIL(),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_BACKFILL_FAILED_TITLE()),
    }),
  )
  const restore = useMutation(
    api.automations.restore.mutationOptions({
      onSuccess: (answer, input) => {
        store(answer)
        setHistory(false)
        void queryClient.invalidateQueries(api.automations.versions.queryFilter({ id }))
        toast.success(DASHBOARD_EDITOR_RESTORED_TITLE(), {
          description: editorRestoredDetail(input.version),
        })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_RESTORE_FAILED_TITLE()),
    }),
  )
  const remove = useMutation(
    api.automations.remove.mutationOptions({
      onSuccess: () => {
        lists()
        toast.success(DASHBOARD_EDITOR_DELETED_TITLE(), {
          description: DASHBOARD_EDITOR_DELETED_DETAIL(),
        })
        void navigate(dashboardPath(DASHBOARD_SCREENS.AUTOMATIONS), { viewTransition: true })
      },
      onError: dashboardFailed(DASHBOARD_EDITOR_DELETE_FAILED_TITLE()),
    }),
  )

  const saved = async (title: string): Promise<boolean> => {
    const held = await editor.flush()
    if (!held) toast.error(title, { description: DASHBOARD_EDITOR_UNSAVED_REASON() })
    return held
  }

  const after = async (title: string, act: () => Promise<unknown>) => {
    if (working) return
    setWorking(true)
    try {
      if (await saved(title)) await act()
    } catch {
      return
    } finally {
      setWorking(false)
    }
  }

  const blockedReason = blocking
    ? owner
      ? editorProblemHint(editorStepTitle(owner), blocking.message)
      : blocking.message
    : unchanged
      ? DASHBOARD_EDITOR_PUBLISHED_HINT()
      : null

  useHotkeys(DASHBOARD_EDITOR_UNDO_HOTKEY, () => editor.undo(), { preventDefault: true }, [editor])
  useHotkeys(DASHBOARD_EDITOR_REDO_HOTKEY, () => editor.redo(), { preventDefault: true }, [editor])

  return (
    <>
      <UndoRedoButtons
        canUndo={editor.canUndo}
        canRedo={editor.canRedo}
        undoStep={null}
        redoStep={null}
        onUndo={editor.undo}
        onRedo={editor.redo}
      />
      <SaveIndicator
        state={editor.save}
        hint={failed ? DASHBOARD_EDITOR_SAVE_FAILED_HINT() : DASHBOARD_EDITOR_SAVE_HINT()}
        onRetry={() => void editor.flush()}
      />
      <SubmitButton
        type="button"
        size="sm"
        className={STUDIO_ICON_ACTION_CLASS}
        variant="outline"
        data-demo="test-automation"
        blockedReason={steps.length === 0 ? DASHBOARD_EDITOR_TEST_EMPTY_REASON() : null}
        onClick={() => setTesting(true)}
      >
        <Flask />
        <span className="max-sm:sr-only">{DASHBOARD_EDITOR_TEST()}</span>
      </SubmitButton>
      {active || waits ? (
        <Button
          size="sm"
          variant="outline"
          data-demo="automation-toggle"
          disabled={pause.isPending}
          onClick={() => setPausing(true)}
        >
          <Pause />
          {waits ? DASHBOARD_EDITOR_KEEP_PAUSED() : DASHBOARD_EDITOR_PAUSE()}
        </Button>
      ) : null}
      {paused ? (
        <Button
          size="sm"
          variant="outline"
          data-demo="automation-toggle"
          disabled={resume.isPending}
          onClick={() => resume.mutate({ id })}
        >
          <Play />
          {DASHBOARD_EDITOR_RESUME()}
        </Button>
      ) : null}
      <SubmitButton
        type="button"
        size="sm"
        data-demo="publish-automation"
        disabled={working || publish.isPending}
        blockedReason={blockedReason}
        hint={DASHBOARD_EDITOR_PUBLISH_HINT()}
        onClick={() =>
          void after(DASHBOARD_EDITOR_PUBLISH_FAILED_TITLE(), () => publish.mutateAsync({ id }))
        }
      >
        <CloudArrowUp />
        {DASHBOARD_EDITOR_PUBLISH()}
      </SubmitButton>
      <MoreMenu
        header
        iconOnly
        label={DASHBOARD_EDITOR_MORE_LABEL()}
        busy={duplicate.isPending || remove.isPending}
      >
        <MenuActionItem
          icon={UserCirclePlus}
          label={DASHBOARD_EDITOR_MORE_ENROLL()}
          reason={active && automation.version > 0 ? null : DASHBOARD_EDITOR_ENROLL_OFF()}
          onSelect={() => setEnrolling(true)}
        />
        <MenuActionItem
          icon={UsersThree}
          label={DASHBOARD_EDITOR_MORE_BACKFILL()}
          reason={backfillReason}
          onSelect={() => setFilling(true)}
        />
        <MenuActionItem
          icon={ClockCounterClockwise}
          label={DASHBOARD_EDITOR_MORE_VERSIONS()}
          onSelect={() => setHistory(true)}
        />
        <MenuActionItem
          icon={Copy}
          label={DASHBOARD_EDITOR_MORE_DUPLICATE()}
          onSelect={() =>
            void after(DASHBOARD_EDITOR_DUPLICATE_FAILED_TITLE(), () =>
              duplicate.mutateAsync({ id }),
            )
          }
        />
        <DropdownMenuSeparator />
        <MenuActionItem
          icon={Trash}
          label={DASHBOARD_EDITOR_MORE_DELETE()}
          variant={DROPDOWN_MENU_ITEM_VARIANTS.DESTRUCTIVE}
          onSelect={() => setRemoving(true)}
        />
      </MoreMenu>
      <DashboardAutomationTestDialog
        automationId={id}
        open={testing}
        onOpenChange={setTesting}
        onBeforeRun={() => saved(DASHBOARD_EDITOR_TEST_FAILED_TITLE())}
      />
      <DashboardAutomationPauseDialog
        open={pausing}
        onOpenChange={setPausing}
        busy={pause.isPending}
        onPause={(runs) => pause.mutate({ id, runs })}
      />
      <DashboardCreateDialog
        open={enrolling}
        onOpenChange={setEnrolling}
        title={DASHBOARD_EDITOR_ENROLL_TITLE()}
        description={DASHBOARD_EDITOR_ENROLL_DESCRIPTION()}
        fields={editorEnrollFields}
        submitLabel={DASHBOARD_EDITOR_ENROLL_SUBMIT()}
        onCreate={async (values) => {
          const data = editorDataOf(values.data ?? '')
          if (data === null) {
            toast.error(DASHBOARD_EDITOR_DATA_INVALID_TITLE(), {
              description: DASHBOARD_EDITOR_DATA_INVALID(),
            })
            throw new Error(DASHBOARD_EDITOR_DATA_INVALID())
          }
          await enroll.mutateAsync({ id, email: values.email, data })
        }}
      />
      <DashboardCreateDialog
        open={filling}
        onOpenChange={setFilling}
        title={DASHBOARD_EDITOR_BACKFILL_TITLE()}
        description={DASHBOARD_EDITOR_BACKFILL_DESCRIPTION()}
        fields={[]}
        submitLabel={DASHBOARD_EDITOR_BACKFILL_SUBMIT()}
        onCreate={() => backfill.mutateAsync({ id })}
      />
      <DashboardAutomationVersions
        automationId={id}
        name={automation.name}
        steps={steps}
        trigger={editor.draft?.trigger ?? automation.trigger}
        open={history}
        onOpenChange={setHistory}
        busy={restore.isPending || working}
        onRestore={(version) =>
          void after(DASHBOARD_EDITOR_RESTORE_FAILED_TITLE(), () =>
            restore.mutateAsync({ id, version }),
          )
        }
      />
      <DashboardRemoveDialog
        open={removing}
        onOpenChange={setRemoving}
        title={editorDeleteTitle(automation.name)}
        description={DASHBOARD_EDITOR_DELETE_DESCRIPTION()}
        actionLabel={DASHBOARD_EDITOR_DELETE_ACTION()}
        busy={remove.isPending}
        onConfirm={() => {
          void editor.flush().then(() => remove.mutate({ id }))
        }}
      />
    </>
  )
}
