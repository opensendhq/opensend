import { DashboardSignInBody } from '@/components/dashboard/dashboard-sign-in-body'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DOCS_SCENE_SIGN_IN_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneSignInProps } from '@/types/interfaces/docs'

export function DocsSceneSignIn({ scene, title, description, children }: DocsSceneSignInProps) {
  return (
    <DocsSceneWindow scene={scene}>
      <div className={DOCS_SCENE_SIGN_IN_CLASS}>
        <DashboardSignInBody title={title} description={description}>
          {children}
        </DashboardSignInBody>
      </div>
    </DocsSceneWindow>
  )
}
