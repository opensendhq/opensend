import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { SiteUnsubscribePage } from '@/components/site/pages/site-unsubscribe-page'
import {
  DOCS_SCENE_UNSUBSCRIBE_BLOCKS,
  DOCS_SCENE_UNSUBSCRIBE_MARKS,
} from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_AUDIENCES_LEAVE_STEPS } from '@/constants/site-audiences'
import type { DocsSceneUnsubscribeProps } from '@/types/types/docs'

export function DocsSceneUnsubscribe({ scene, mark, step }: DocsSceneUnsubscribeProps) {
  return (
    <DocsSceneWindow scene={scene}>
      <div className={DOCS_SCENE_PAGE_CLASS}>
        <SiteUnsubscribePage
          step={
            scene === DOCS_SCENES.UNSUBSCRIBE_TOPICS
              ? SITE_AUDIENCES_LEAVE_STEPS.TOPICS
              : scene === DOCS_SCENES.UNSUBSCRIBE_DONE
                ? SITE_AUDIENCES_LEAVE_STEPS.DONE
                : SITE_AUDIENCES_LEAVE_STEPS.ASK
          }
          wrap={(part, node) => (
            <DocsWalkthroughMark
              id={DOCS_SCENE_UNSUBSCRIBE_MARKS[part]}
              mark={mark}
              step={step}
              className={
                DOCS_SCENE_UNSUBSCRIBE_BLOCKS.includes(part)
                  ? DOCS_WALKTHROUGH_BLOCK_MARK_CLASS
                  : undefined
              }
            >
              {node}
            </DocsWalkthroughMark>
          )}
        />
      </div>
    </DocsSceneWindow>
  )
}
