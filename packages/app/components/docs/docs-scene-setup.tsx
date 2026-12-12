import { DashboardSetupInputs } from '@/components/dashboard/dashboard-setup-inputs'
import { DocsSceneServerSending } from '@/components/docs/docs-scene-server-sending'
import { DocsSceneSignIn } from '@/components/docs/docs-scene-sign-in'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_SETUP_ACTION,
  DASHBOARD_SETUP_DESCRIPTION,
  DASHBOARD_SETUP_HEADING,
  DASHBOARD_SETUP_SENDING_DESCRIPTION,
  DASHBOARD_SETUP_SENDING_HEADING,
  DASHBOARD_SETUP_SENDING_LATER,
} from '@/constants/dashboard-setup'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import {
  DOCS_SCENE_FORM_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_SETUP_VALUES,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneSetupProps } from '@/types/types/docs'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'

export function DocsSceneSetup({ scene, mark, step }: DocsSceneSetupProps) {
  if (scene === DOCS_SCENES.SETUP_SENDING) {
    return (
      <DocsSceneSignIn
        scene={scene}
        title={DASHBOARD_SETUP_SENDING_HEADING()}
        description={DASHBOARD_SETUP_SENDING_DESCRIPTION()}
      >
        <DocsSceneServerSending wide mark={mark} step={step} />
        <Button type="button" variant="ghost">
          {DASHBOARD_SETUP_SENDING_LATER()}
        </Button>
      </DocsSceneSignIn>
    )
  }

  return (
    <DocsSceneSignIn
      scene={scene}
      title={DASHBOARD_SETUP_HEADING()}
      description={DASHBOARD_SETUP_DESCRIPTION()}
    >
      <div className={DOCS_SCENE_FORM_CLASS}>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.SETUP_FIELDS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardSetupInputs
            values={DOCS_SCENE_SETUP_VALUES}
            problems={{}}
            autoFocus={false}
            onChange={() => undefined}
          />
        </DocsWalkthroughMark>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.SETUP_SUBMIT}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <Button type="button">
            {DASHBOARD_SETUP_ACTION()}
            <Kbd
              aria-hidden
              keys={DASHBOARD_SIGN_IN_ENTER_KEY}
              tone="inverted"
              className="hidden sm:inline-flex"
            />
          </Button>
        </DocsWalkthroughMark>
      </div>
    </DocsSceneSignIn>
  )
}
