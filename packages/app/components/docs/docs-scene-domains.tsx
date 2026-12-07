import { DocsSceneDomainsPage } from '@/components/docs/docs-scene-domains-page'
import { SiteWindow } from '@/components/site/site-window'
import { DOCS_SCENE_LABELS, DOCS_SCENE_WINDOW_CLASS, DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneDomainsProps } from '@/types/types/docs'

export function DocsSceneDomains({ mark, step }: DocsSceneDomainsProps) {
  return (
    <SiteWindow label={DOCS_SCENE_LABELS[DOCS_SCENES.DOMAINS]()} className={DOCS_SCENE_WINDOW_CLASS}>
      <DocsSceneDomainsPage mark={mark} step={step} />
    </SiteWindow>
  )
}
