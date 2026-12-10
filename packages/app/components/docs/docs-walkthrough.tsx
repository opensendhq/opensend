import { DocsText } from '@/components/docs/docs-text'
import { DocsWalkthroughPicture } from '@/components/docs/docs-walkthrough-picture'
import { DOCS_SCENE_MARK_ICONS } from '@/constants/docs-scene-icons'
import {
  DOCS_SCENE_MARK_SELECTOR,
  DOCS_WALKTHROUGH_CLASS,
  DOCS_WALKTHROUGH_PICTURE_CLASS,
  DOCS_WALKTHROUGH_PLATE_CLASS,
  DOCS_WALKTHROUGH_STAGE_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneScrollTop } from '@/lib/docs-scenes'
import type { DocsWalkthroughProps } from '@/types/interfaces/docs'
import { FigureStage } from '@repo/ui/components/figure-stage'
import { StepList } from '@repo/ui/components/step-list'
import { STEP_LIST_SIZES } from '@repo/ui/constants/tones'
import { useEffect, useRef, useState } from 'react'

export function DocsWalkthrough({ block, links }: DocsWalkthroughProps) {
  const [chosen, setChosen] = useState(block.steps[0]?.id ?? '')
  const at = Math.max(
    0,
    block.steps.findIndex((step) => step.id === chosen),
  )
  const open = block.steps[at]
  const picture = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = picture.current?.firstElementChild
    const marked = frame?.querySelector(DOCS_SCENE_MARK_SELECTOR)
    if (!(frame instanceof HTMLElement) || !(marked instanceof HTMLElement)) return
    frame.scrollTop = docsSceneScrollTop(frame, marked)
  }, [chosen])

  if (!open) return null

  return (
    <figure className={DOCS_WALKTHROUGH_CLASS}>
      <FigureStage
        tone={block.tone}
        className={DOCS_WALKTHROUGH_STAGE_CLASS}
        plateClassName={DOCS_WALKTHROUGH_PLATE_CLASS}
      >
        <div key={open.id} ref={picture} className={DOCS_WALKTHROUGH_PICTURE_CLASS}>
          <DocsWalkthroughPicture scene={open.scene} mark={open.mark} step={at + 1} />
        </div>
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
