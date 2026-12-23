import { DashboardAuthorizeAccess } from '@/components/dashboard/dashboard-authorize-access'
import { DashboardSignInBody } from '@/components/dashboard/dashboard-sign-in-body'
import { SiteWindow } from '@/components/site/site-window'
import {
  DASHBOARD_AUTHORIZE_ALLOW,
  DASHBOARD_AUTHORIZE_DENY,
  dashboardAuthorizeHeading,
  dashboardAuthorizeIntro,
} from '@/constants/dashboard-authorize'
import {
  DOCS_SCENE_BUTTONS_CLASS,
  DOCS_SCENE_FORM_CLASS,
  DOCS_SCENE_SIGN_IN_CLASS,
} from '@/constants/docs-scenes'
import { siteAgentParty } from '@/constants/site-agent-clients'
import type { SiteAgentClientPartProps } from '@/types/interfaces/site-agent-clients'
import { DASHBOARD_KEY_ACCESS } from '@repo/api/constants/dashboard-sets'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function SiteAgentClientSignIn({ client, name }: SiteAgentClientPartProps) {
  const party = siteAgentParty(client, name)

  return (
    <SiteWindow label={m['site.agentClient.signInFigure']({ client: name })}>
      <div className={DOCS_SCENE_SIGN_IN_CLASS}>
        <DashboardSignInBody
          title={dashboardAuthorizeHeading(party)}
          description={dashboardAuthorizeIntro(party)}
        >
          <div className={DOCS_SCENE_FORM_CLASS}>
            <DashboardAuthorizeAccess
              value={DASHBOARD_KEY_ACCESS.FULL}
              onValueChange={() => undefined}
            />
            <div className={DOCS_SCENE_BUTTONS_CLASS}>
              <Button type="button" className="flex-1">
                {DASHBOARD_AUTHORIZE_ALLOW()}
              </Button>
              <Button type="button" variant="outline">
                {DASHBOARD_AUTHORIZE_DENY()}
              </Button>
            </div>
          </div>
        </DashboardSignInBody>
      </div>
    </SiteWindow>
  )
}
