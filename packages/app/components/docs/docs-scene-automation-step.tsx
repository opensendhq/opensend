import { DashboardAutomationInspector } from '@/components/dashboard/dashboard-automation-inspector'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { docsSceneDigestDraft, docsSceneDigestLists } from '@/constants/docs-scene-samples'
import { DOCS_SCENE_MARKS, DOCS_WALKTHROUGH_BLOCK_MARK_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneAutomationStepProps } from '@/types/types/docs'
import { DASHBOARD_AUTOMATION_STEP_KINDS } from '@repo/api/constants/dashboard-automations'
import { useMemo } from 'react'

export function DocsSceneAutomationStep({ scene, mark, step }: DocsSceneAutomationStepProps) {
  const draft = useMemo(() => docsSceneDigestDraft(), [])
  const lists = useMemo(() => docsSceneDigestLists(draft?.steps ?? []), [draft])
  const email = draft?.steps.find(
    (each) => each.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
  )

  return (
    <DocsSceneWindow scene={scene}>
      {draft && email ? (
        <DashboardAutomationInspector
          selection={email.id}
          draft={draft}
          problems={[]}
          stats={[]}
          lists={lists}
          onTrigger={() => undefined}
          onStep={() => undefined}
          onRemove={() => undefined}
          onClose={() => undefined}
          wrapField={(field, node) =>
            field.demo === DOCS_SCENE_MARKS.STEP_TOPIC ? (
              <DocsWalkthroughMark
                id={DOCS_SCENE_MARKS.STEP_TOPIC}
                mark={mark}
                step={step}
                className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
              >
                {node}
              </DocsWalkthroughMark>
            ) : (
              node
            )
          }
        />
      ) : null}
    </DocsSceneWindow>
  )
}
