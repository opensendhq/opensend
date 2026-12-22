import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsText } from '@/components/docs/docs-text'
import { DocsWalkthroughPicture } from '@/components/docs/docs-walkthrough-picture'
import { DOCS_SCENE_MARK_ICONS } from '@/constants/docs-scene-icons'
import {
  DOCS_WALKTHROUGH_CLASS,
  DOCS_WALKTHROUGH_PLATE_CLASS,
  DOCS_WALKTHROUGH_STAGE_CLASS,
} from '@/constants/docs-scenes'
import type { DocsWalkthroughProps } from '@/types/interfaces/docs'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { StepList } from '@repo/ui/components/step-list'
import { STEP_LIST_SIZES } from '@repo/ui/constants/tones'
import { Suspense, useDeferredValue, useState } from 'react'

export function DocsWalkthrough({ block, links }: DocsWalkthroughProps) {
  const [chosen, setChosen] = useState(block.steps[0]?.id ?? '')
  const at = Math.max(
    0,
    block.steps.findIndex((step) => step.id === chosen),
  )
  const drawnAt = useDeferredValue(at)
  const open = block.steps[at]
  const drawn = block.steps[drawnAt]

  if (!open || !drawn) return null

  return (
    <figure className={DOCS_WALKTHROUGH_CLASS}>
      <FigureStage
        tone={block.tone}
        className={DOCS_WALKTHROUGH_STAGE_CLASS}
        plateClassName={DOCS_WALKTHROUGH_PLATE_CLASS}
      >
        <Suspense fallback={<DocsSceneWindow scene={drawn.scene} />}>
          <DocsWalkthroughPicture
            key={drawn.id}
            scene={drawn.scene}
            mark={drawn.mark}
            step={drawnAt + 1}
          />
        </Suspense>
      </FigureStage>
      <StepList
        size={STEP_LIST_SIZES.COMPACT}
        items={block.steps.map((step) => ({
          id: step.id,
          icon: step.icon ?? DOCS_SCENE_MARK_ICONS[step.mark],
          title: step.title,
          description: <DocsText text={step.text} links={links} />,
        }))}
        value={open.id}
        onValueChange={setChosen}
        label={block.label}
        tone={block.tone}
        className="bg-background"
      />
    </figure>
  )
}
