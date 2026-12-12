import {
  DASHBOARD_EDITOR_CANVAS_CLASS,
  DASHBOARD_EDITOR_DESELECT_HOTKEY,
  DASHBOARD_EDITOR_FLOW_CLASS,
  DASHBOARD_EDITOR_LAYOUT_BARE_CLASS,
  DASHBOARD_EDITOR_LAYOUT_CLASS,
  DASHBOARD_EDITOR_NOTICE_CLASS,
  DASHBOARD_EDITOR_NO_STEPS,
  DASHBOARD_EDITOR_REMOVE_ACTION,
  DASHBOARD_EDITOR_REMOVE_DESCRIPTION,
  DASHBOARD_EDITOR_REMOVE_HOTKEY,
  DASHBOARD_EDITOR_SKELETON_CLASS,
  DASHBOARD_EDITOR_TRIGGER_ID,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_FULL_REASON,
  DASHBOARD_EDITOR_GENERAL_PROBLEMS,
  DASHBOARD_EDITOR_NOT_ADDED_TITLE,
  DASHBOARD_EDITOR_NO_END_REASON,
  editorRemoveTitle,
} from '@/constants/dashboard-automation-editor-copy'
import {
  editorBlocked,
  editorGeneralProblems,
  editorInserted,
  editorNewStep,
  editorPickAnchor,
  editorRemovalOf,
  editorRemoved,
  editorReplaced,
  editorStepTitle,
} from '@/lib/dashboard-automation-editor'
import type {
  DashboardAutomationFlowProps,
  DashboardEditorAnchor,
  DashboardEditorRemoval,
} from '@/types/interfaces/dashboard-automation-editor'
import { DashboardAutomationInspector } from '@/components/dashboard/dashboard-automation-inspector'
import { DashboardAutomationPalette } from '@/components/dashboard/dashboard-automation-palette'
import { DashboardAutomationCanvas } from '@/components/dashboard/dashboard-automation-canvas'
import type { DashboardAutomationStepKind } from '@repo/api/types/types/dashboard-automations'
import { DASHBOARD_AUTOMATION_STEPS_MAX } from '@repo/api/constants/dashboard-automations'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { useDashboardAutomationLists } from '@/hooks/use-dashboard-automation-lists'
import { Skeleton } from '@repo/ui/components/skeleton'
import { Notice } from '@repo/ui/components/notice'
import { Warning } from '@phosphor-icons/react'
import { toast } from '@repo/ui/lib/toast'
import { overlayIsOpen } from '@repo/ui/lib/action-button'
import { useHotkeys } from 'react-hotkeys-hook'
import { useState } from 'react'

export function DashboardAutomationFlow({ automation, editor }: DashboardAutomationFlowProps) {
  const [selection, setSelection] = useState<string | null>(DASHBOARD_EDITOR_TRIGGER_ID)
  const [dragKind, setDragKind] = useState<DashboardAutomationStepKind | null>(null)
  const [focusToken, setFocusToken] = useState(0)
  const [removal, setRemoval] = useState<DashboardEditorRemoval | null>(null)
  const draft = editor.draft
  const lists = useDashboardAutomationLists(draft?.steps ?? DASHBOARD_EDITOR_NO_STEPS)

  const insert = (kind: DashboardAutomationStepKind, anchor: DashboardEditorAnchor) => {
    const current = editor.read()
    if (!current) return
    const reason = editorBlocked(current.steps, kind, anchor)
    if (reason) {
      toast.warning(DASHBOARD_EDITOR_NOT_ADDED_TITLE(), { description: reason })
      return
    }
    const fresh = editorNewStep(current.steps, kind)
    editor.setSteps(editorInserted(current.steps, anchor, fresh))
    setSelection(fresh.id)
    setFocusToken((token) => token + 1)
  }

  const pick = (kind: DashboardAutomationStepKind) => {
    const current = editor.read()
    if (!current) return
    const anchor = editorPickAnchor(current.steps, selection, kind)
    if (anchor) insert(kind, anchor)
    else
      toast.warning(DASHBOARD_EDITOR_NOT_ADDED_TITLE(), {
        description: DASHBOARD_EDITOR_NO_END_REASON(),
      })
  }

  const drop = (id: string) => {
    const current = editor.read()
    if (!current) return
    editor.setSteps(editorRemoved(current.steps, id))
    setSelection((held) => (held === id ? null : held))
    setRemoval(null)
  }

  const remove = (id: string) => {
    const current = editor.read()
    const step = current?.steps.find((each) => each.id === id)
    if (!current || !step) return
    const count = editorRemovalOf(current.steps, id).length
    if (count > 1) setRemoval({ id, title: editorStepTitle(step), count })
    else drop(id)
  }

  useHotkeys(
    DASHBOARD_EDITOR_REMOVE_HOTKEY,
    () => {
      if (selection && selection !== DASHBOARD_EDITOR_TRIGGER_ID && !overlayIsOpen()) remove(selection)
    },
    { preventDefault: true },
    [selection],
  )

  useHotkeys(
    DASHBOARD_EDITOR_DESELECT_HOTKEY,
    () => {
      if (!overlayIsOpen()) setSelection(null)
    },
    { enableOnFormTags: false },
    [],
  )

  if (!draft) return <Skeleton className={DASHBOARD_EDITOR_SKELETON_CLASS} />

  const general = editorGeneralProblems(automation.problems)
  const crowded = draft.steps.length >= DASHBOARD_AUTOMATION_STEPS_MAX

  const picked =
    selection === DASHBOARD_EDITOR_TRIGGER_ID || draft.steps.some((step) => step.id === selection)

  return (
    <>
      <div className={DASHBOARD_EDITOR_FLOW_CLASS}>
        {general.length > 0 ? (
          <div className={DASHBOARD_EDITOR_NOTICE_CLASS}>
            <Notice tone="warn" icon={Warning}>
              <span className="font-medium">{DASHBOARD_EDITOR_GENERAL_PROBLEMS()}</span>
              {general.map((problem) => (
                <span key={`${problem.field}:${problem.code}`}>{problem.message}</span>
              ))}
            </Notice>
          </div>
        ) : null}
        <div className={picked ? DASHBOARD_EDITOR_LAYOUT_CLASS : DASHBOARD_EDITOR_LAYOUT_BARE_CLASS}>
          <DashboardAutomationPalette
            reasonOf={() => (crowded ? DASHBOARD_EDITOR_FULL_REASON() : null)}
            onPick={pick}
            onDragChange={setDragKind}
          />
          <div className={DASHBOARD_EDITOR_CANVAS_CLASS}>
            <div className="absolute inset-0">
              <DashboardAutomationCanvas
                name={automation.name}
                draft={draft}
                problems={automation.problems}
                stats={automation.stepStats}
                names={lists.names}
                selection={selection}
                focusToken={focusToken}
                dragKind={dragKind}
                onSelect={setSelection}
                onInsert={insert}
              />
            </div>
          </div>
          {picked ? (
            <DashboardAutomationInspector
              key={selection}
              selection={selection}
              draft={draft}
              problems={automation.problems}
              stats={automation.stepStats}
              lists={lists}
              onTrigger={editor.setTrigger}
              onStep={(step) => {
                const current = editor.read()
                if (current) editor.setSteps(editorReplaced(current.steps, step))
              }}
              onRemove={remove}
              onClose={() => setSelection(null)}
            />
          ) : null}
        </div>
      </div>
      <DashboardRemoveDialog
        open={removal !== null}
        onOpenChange={(open) => {
          if (!open) setRemoval(null)
        }}
        title={removal ? editorRemoveTitle(removal.title, removal.count) : ''}
        description={DASHBOARD_EDITOR_REMOVE_DESCRIPTION()}
        actionLabel={DASHBOARD_EDITOR_REMOVE_ACTION()}
        busy={false}
        onConfirm={() => {
          if (removal) drop(removal.id)
        }}
      />
    </>
  )
}
