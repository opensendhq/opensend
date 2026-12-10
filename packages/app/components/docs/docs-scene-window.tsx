import { SiteWindow } from '@/components/site/site-window'
import { DOCS_SCENE_LABELS, DOCS_SCENE_WINDOW_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneWindowProps } from '@/types/interfaces/docs'

export function DocsSceneWindow({ scene, children }: DocsSceneWindowProps) {
  return (
    <SiteWindow label={DOCS_SCENE_LABELS[scene]()} className={DOCS_SCENE_WINDOW_CLASS}>
      {children}
    </SiteWindow>
  )
}
