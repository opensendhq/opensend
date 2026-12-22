import { DOCS_SCENE_PICTURES } from '@/constants/docs-scene-pictures'
import { DOCS_SCENE_MARK_SELECTOR, DOCS_WALKTHROUGH_PICTURE_CLASS } from '@/constants/docs-scenes'
import { docsSceneScrollTop } from '@/lib/docs-blocks'
import type { DocsWalkthroughPictureProps } from '@/types/interfaces/docs'
import { useEffect, useRef } from 'react'

export function DocsWalkthroughPicture({ scene, mark, step }: DocsWalkthroughPictureProps) {
  const picture = useRef<HTMLDivElement>(null)
  const Picture = DOCS_SCENE_PICTURES[scene]

  useEffect(() => {
    const frame = picture.current?.firstElementChild
    const marked = frame?.querySelector(DOCS_SCENE_MARK_SELECTOR)
    if (!(frame instanceof HTMLElement) || !(marked instanceof HTMLElement)) return
    frame.scrollTop = docsSceneScrollTop(frame, marked)
  }, [])

  return (
    <div ref={picture} className={DOCS_WALKTHROUGH_PICTURE_CLASS}>
      <Picture scene={scene} mark={mark} step={step} />
    </div>
  )
}
