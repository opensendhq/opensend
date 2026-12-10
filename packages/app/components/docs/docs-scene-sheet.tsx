import {
  DOCS_SCENE_LAYER_CLASS,
  DOCS_SCENE_SHEET_BAR_CLASS,
  DOCS_SCENE_SHEET_CLASS,
  DOCS_SCENE_SHEET_SCRIM_CLASS,
  DOCS_SCENE_SHEET_TITLE_CLASS,
  DOCS_SCENE_STACK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneSheetProps } from '@/types/interfaces/docs'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'

export function DocsSceneSheet({ title, page, children }: DocsSceneSheetProps) {
  return (
    <div className={DOCS_SCENE_STACK_CLASS}>
      <div className={DOCS_SCENE_LAYER_CLASS}>{page}</div>
      <div className={DOCS_SCENE_SHEET_SCRIM_CLASS}>
        <div className={DOCS_SCENE_SHEET_CLASS}>
          <div className={DOCS_SCENE_SHEET_BAR_CLASS}>
            <span className={DOCS_SCENE_SHEET_TITLE_CLASS}>{title}</span>
            <EscapeCloseButton />
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
