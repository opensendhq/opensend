import { DashboardServerLimits } from '@/components/dashboard/dashboard-server-limits'
import { DashboardServerSmtp } from '@/components/dashboard/dashboard-server-smtp'
import { DocsSceneServerSending } from '@/components/docs/docs-scene-server-sending'
import { DocsSceneSettingsPage } from '@/components/docs/docs-scene-settings-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SETTINGS_TAB_IDS, DASHBOARD_SETTINGS_VIEW_IDS } from '@/constants/dashboard'
import {
  DASHBOARD_SERVER_SENDING_BODY_CLASS,
  DASHBOARD_SERVER_SENDING_DESCRIPTION,
  DASHBOARD_SERVER_SENDING_TITLE,
  DASHBOARD_SERVER_SIGN_UPS_HINT,
  DASHBOARD_SERVER_SIGN_UPS_ICON,
  DASHBOARD_SERVER_SIGN_UPS_LABEL,
  DASHBOARD_SERVER_SIGN_UPS_TITLE,
  dashboardServerLimitValue,
} from '@/constants/dashboard-server'
import { DOCS_SCENE_SERVER_VIEWS, DOCS_SCENE_SMTP } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_MARKS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneServer } from '@/lib/docs-scenes'
import type { DocsSceneServerProps } from '@/types/types/docs'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { Switch } from '@repo/ui/components/switch'
import { useMemo } from 'react'

export function DocsSceneServer({ scene, mark, step }: DocsSceneServerProps) {
  const server = useMemo(() => docsSceneServer(), [])
  const view = DOCS_SCENE_SERVER_VIEWS[mark ?? DOCS_SCENE_MARKS.SERVER_SENDING]

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneSettingsPage tab={DASHBOARD_SETTINGS_TAB_IDS.SERVER} view={view}>
        {view === DASHBOARD_SETTINGS_VIEW_IDS.SIGN_UPS ? (
          <SettingsSection title={DASHBOARD_SERVER_SIGN_UPS_TITLE()} className="mb-0">
            <SettingsRow
              label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
              icon={DASHBOARD_SERVER_SIGN_UPS_ICON}
              hint={DASHBOARD_SERVER_SIGN_UPS_HINT()}
              action={
                <DocsWalkthroughMark id={DOCS_SCENE_MARKS.SERVER_SIGN_UPS} mark={mark} step={step}>
                  <Switch
                    checked={server?.signUps === DASHBOARD_SIGN_UPS.OPEN}
                    aria-label={DASHBOARD_SERVER_SIGN_UPS_LABEL()}
                  />
                </DocsWalkthroughMark>
              }
            />
          </SettingsSection>
        ) : null}
        {view === DASHBOARD_SETTINGS_VIEW_IDS.LIMITS ? (
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.SERVER_LIMITS}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DashboardServerLimits
              entries={server?.limits ?? []}
              valueOf={(entry) => dashboardServerLimitValue(entry.limit)}
              disabled={false}
              idle
              busy={false}
              onChange={() => undefined}
              onSubmit={(event) => event.preventDefault()}
            />
          </DocsWalkthroughMark>
        ) : null}
        {view === DASHBOARD_SETTINGS_VIEW_IDS.SENDING ? (
          <>
            <SettingsSection
              title={DASHBOARD_SERVER_SENDING_TITLE()}
              description={DASHBOARD_SERVER_SENDING_DESCRIPTION()}
            >
              <div className={DASHBOARD_SERVER_SENDING_BODY_CLASS}>
                <DocsSceneServerSending mark={mark} step={step} />
              </div>
            </SettingsSection>
            <DashboardServerSmtp smtp={DOCS_SCENE_SMTP} />
          </>
        ) : null}
      </DocsSceneSettingsPage>
    </DocsSceneWindow>
  )
}
