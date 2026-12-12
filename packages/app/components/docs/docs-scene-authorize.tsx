import { DashboardAuthorizeAccess } from '@/components/dashboard/dashboard-authorize-access'
import { DocsSceneSignIn } from '@/components/docs/docs-scene-sign-in'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import {
  DASHBOARD_AUTHORIZE_ALLOW,
  DASHBOARD_AUTHORIZE_DENY,
  dashboardAuthorizeHeading,
  dashboardAuthorizeIntro,
} from '@/constants/dashboard-authorize'
import { DASHBOARD_SIGN_IN_ENTER_KEY } from '@/constants/dashboard-sign-in'
import {
  DOCS_SCENE_BUTTONS_CLASS,
  DOCS_SCENE_CLI_CLIENT,
  DOCS_SCENE_FORM_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_MCP_CLIENT,
  DOCS_SCENE_WIDE_MARK_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneAuthorizeProps } from '@/types/types/docs'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { Button } from '@repo/ui/components/button'
import { Kbd } from '@repo/ui/components/kbd'

export function DocsSceneAuthorize({ scene, mark, step }: DocsSceneAuthorizeProps) {
  const client = scene === DOCS_SCENES.AUTHORIZE_MCP ? DOCS_SCENE_MCP_CLIENT : DOCS_SCENE_CLI_CLIENT

  return (
    <DocsSceneSignIn
      scene={scene}
      title={dashboardAuthorizeHeading(client)}
      description={dashboardAuthorizeIntro('', true)}
    >
      <div className={DOCS_SCENE_FORM_CLASS}>
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.AUTHORIZE_ACCESS}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardAuthorizeAccess
            value={DASHBOARD_KEY_ACCESS.FULL}
            onValueChange={() => undefined}
          />
        </DocsWalkthroughMark>
        <div className={DOCS_SCENE_BUTTONS_CLASS}>
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.AUTHORIZE_ALLOW}
            mark={mark}
            step={step}
            className={DOCS_SCENE_WIDE_MARK_CLASS}
          >
            <Button type="button" className="flex-1">
              {DASHBOARD_AUTHORIZE_ALLOW()}
              <Kbd
                aria-hidden
                keys={DASHBOARD_SIGN_IN_ENTER_KEY}
                tone="inverted"
                className="hidden sm:inline-flex"
              />
            </Button>
          </DocsWalkthroughMark>
          <Button type="button" variant="outline">
            {DASHBOARD_AUTHORIZE_DENY()}
          </Button>
        </div>
      </div>
    </DocsSceneSignIn>
  )
}
