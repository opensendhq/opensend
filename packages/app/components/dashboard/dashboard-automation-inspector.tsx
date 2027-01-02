import { DashboardAutomationField } from '@/components/dashboard/dashboard-automation-field'
import {
  DASHBOARD_EDITOR_INSPECTOR_CLASS,
  DASHBOARD_EDITOR_INSPECTOR_CLOSE,
  DASHBOARD_EDITOR_SOURCES,
  DASHBOARD_EDITOR_STEP_ID_LABEL,
  DASHBOARD_EDITOR_STEP_KIND_HINTS,
  DASHBOARD_EDITOR_STEP_LOOKS,
  DASHBOARD_EDITOR_STEP_REMOVE,
  DASHBOARD_EDITOR_TRIGGER_HINT,
  DASHBOARD_EDITOR_TRIGGER_ID,
  DASHBOARD_EDITOR_TRIGGER_TITLE,
} from '@/constants/dashboard-automation-editor'
import { editorInspectorLabel } from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_EDITOR_NAME_FIELD,
  DASHBOARD_EDITOR_STEP_FIELDS,
  DASHBOARD_EDITOR_TRIGGER_FIELDS,
  DASHBOARD_EDITOR_TRIGGER_KIND_FIELD,
} from '@/constants/dashboard-automation-editor-fields'
import { DASHBOARD_STEP_KIND_LABELS } from '@/constants/dashboard-automation-text'
import {
  editorIsLoop,
  editorLoopTargets,
  editorProblemsOf,
  editorStepFacts,
  editorStepPatched,
  editorTriggerPatched,
} from '@/lib/dashboard-automation-editor'
import type { DashboardAutomationInspectorProps } from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardEditorValues } from '@/types/types/dashboard-automation-editor'
import { Lightning, Trash, Warning, X } from '@phosphor-icons/react'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { Button } from '@repo/ui/components/button'
import { Hint } from '@repo/ui/components/hint'
import { IconTile } from '@repo/ui/components/icon-tile'
import { Notice } from '@repo/ui/components/notice'
import { PropertyList } from '@repo/ui/components/property-list'
import { Fragment } from 'react'

export function DashboardAutomationInspector({
  selection,
  draft,
  problems,
  stats,
  lists,
  onTrigger,
  onStep,
  onRemove,
  onClose,
  wrapField,
}: DashboardAutomationInspectorProps) {
  const step = draft.steps.find((each) => each.id === selection)
  if (!step && selection !== DASHBOARD_EDITOR_TRIGGER_ID) return null

  const title = step ? DASHBOARD_STEP_KIND_LABELS[step.kind]?.() : DASHBOARD_EDITOR_TRIGGER_TITLE()
  const values: DashboardEditorValues = step ?? draft.trigger
  const fields = step
    ? [
        { ...DASHBOARD_EDITOR_NAME_FIELD(), placeholder: DASHBOARD_STEP_KIND_LABELS[step.kind]?.() },
        ...DASHBOARD_EDITOR_STEP_FIELDS(lists.aiSteps)[step.kind],
      ]
    : [DASHBOARD_EDITOR_TRIGGER_KIND_FIELD(), ...DASHBOARD_EDITOR_TRIGGER_FIELDS()[draft.trigger.kind]]
  const facts = step ? editorStepFacts(step, stats) : []
  const fitted =
    step && editorIsLoop(step.kind)
      ? {
          ...lists,
          options: {
            ...lists.options,
            [DASHBOARD_EDITOR_SOURCES.LOOP_STEPS]: editorLoopTargets(draft.steps, step.id),
          },
        }
      : lists
  const patch = (change: DashboardEditorValues) => {
    if (step) onStep(editorStepPatched(step, change))
    else onTrigger(editorTriggerPatched(draft.trigger, change))
  }

  return (
    <aside aria-label={editorInspectorLabel(title)} className={DASHBOARD_EDITOR_INSPECTOR_CLASS}>
      <header className="flex items-center gap-2.5 border-b px-4 py-3">
        <IconTile icon={step ? DASHBOARD_EDITOR_STEP_LOOKS[step.kind].icon : Lightning} size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-medium">{title}</h2>
          <p className="text-muted-foreground truncate text-xs">
            {step ? DASHBOARD_EDITOR_STEP_KIND_HINTS[step.kind]?.() : DASHBOARD_EDITOR_TRIGGER_HINT()}
          </p>
        </div>
        {step ? (
          <Hint label={DASHBOARD_EDITOR_STEP_REMOVE()}>
            <Button
              type="button"
              variant="ghost"
              size="iconCompact"
              aria-label={DASHBOARD_EDITOR_STEP_REMOVE()}
              onClick={() => onRemove(step.id)}
            >
              <Trash />
            </Button>
          </Hint>
        ) : null}
        <Hint label={DASHBOARD_EDITOR_INSPECTOR_CLOSE()}>
          <Button
            type="button"
            variant="ghost"
            size="iconCompact"
            aria-label={DASHBOARD_EDITOR_INSPECTOR_CLOSE()}
            onClick={onClose}
          >
            <X />
          </Button>
        </Hint>
      </header>
      <ScrollFade className="flex flex-1 flex-col gap-4 p-4">
        {editorProblemsOf(problems, selection ?? '').map((problem) => (
          <Notice
            key={`${problem.field}:${problem.code}:${problem.message}`}
            tone={problem.blocking ? 'bad' : 'warn'}
            icon={Warning}
          >
            {problem.message}
          </Notice>
        ))}
        {facts.length > 0 ? <PropertyList items={facts} /> : null}
        {fields
          .filter((field) => field.shown?.(values, fitted) ?? true)
          .map((field) => {
            const node = (
              <DashboardAutomationField field={field} values={values} lists={fitted} onPatch={patch} />
            )
            return <Fragment key={field.id}>{wrapField ? wrapField(field, node) : node}</Fragment>
          })}
        {step ? (
          <PropertyList
            columns={1}
            items={[
              {
                id: 'id',
                label: DASHBOARD_EDITOR_STEP_ID_LABEL(),
                value: step.id,
                copy: step.id,
                field: true,
              },
            ]}
          />
        ) : null}
      </ScrollFade>
    </aside>
  )
}
