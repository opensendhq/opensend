import {
  DOCS_SCENE_DIALOG_CLASS,
  DOCS_SCENE_LAYER_CLASS,
  DOCS_SCENE_SCRIM_CLASS,
  DOCS_SCENE_STACK_CLASS,
  DOCS_SCENE_WIDE_DIALOG_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneDialogProps } from '@/types/interfaces/docs'
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { DialogFrame } from '@repo/ui/components/dialog/dialog-frame'
import { DialogDefaultActionScope } from '@repo/ui/components/dialog-default-action'

export function DocsSceneDialog({
  frameTitle,
  title,
  description,
  actions,
  page,
  wide,
  children,
}: DocsSceneDialogProps) {
  return (
    <div className={DOCS_SCENE_STACK_CLASS}>
      <div className={DOCS_SCENE_LAYER_CLASS}>{page}</div>
      <div className={DOCS_SCENE_SCRIM_CLASS}>
        <Dialog open modal={false}>
          <DialogDefaultActionScope.Provider value>
            <div className={wide ? DOCS_SCENE_WIDE_DIALOG_CLASS : DOCS_SCENE_DIALOG_CLASS}>
              <DialogFrame
                frameTitle={frameTitle}
                hideClose={false}
                panel=""
                depth={0}
                actionSlot={null}
                setActionSlot={() => undefined}
                frameActions={actions}
              >
                <DialogHeader>
                  <DialogTitle>{title}</DialogTitle>
                  <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {children}
              </DialogFrame>
            </div>
          </DialogDefaultActionScope.Provider>
        </Dialog>
      </div>
    </div>
  )
}
