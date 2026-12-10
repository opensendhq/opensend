import { DocsSceneSheet } from '@/components/docs/docs-scene-sheet'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DOCS_SCENE_STUDIO_CLASS } from '@/constants/docs-scenes'
import type { DocsSceneStudioProps } from '@/types/interfaces/docs'
import { Studio } from '@repo/ui/components/shell/studio'
import { StudioTitle } from '@repo/ui/components/shell/studio-title'

export function DocsSceneStudio({
  scene,
  label,
  back,
  name,
  meta,
  actions,
  sheetTitle,
  sheet,
  children,
}: DocsSceneStudioProps) {
  const studio = (
    <div className={DOCS_SCENE_STUDIO_CLASS}>
      <Studio
        label={label}
        back={back}
        title={<StudioTitle value={name} label={label} />}
        meta={meta}
        actions={actions}
      >
        {children}
      </Studio>
    </div>
  )

  return (
    <DocsSceneWindow scene={scene}>
      {sheet ? (
        <DocsSceneSheet title={sheetTitle ?? name} page={studio}>
          {sheet}
        </DocsSceneSheet>
      ) : (
        studio
      )}
    </DocsSceneWindow>
  )
}
