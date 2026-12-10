import { DocsSceneDomainsPage } from '@/components/docs/docs-scene-domains-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsSceneDomainsProps } from '@/types/types/docs'

export function DocsSceneDomains({ mark, step }: DocsSceneDomainsProps) {
  return (
    <DocsSceneWindow scene={DOCS_SCENES.DOMAINS}>
      <DocsSceneDomainsPage mark={mark} step={step} />
    </DocsSceneWindow>
  )
}
