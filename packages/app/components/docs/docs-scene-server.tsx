import { DashboardServerLimits } from '@/components/dashboard/dashboard-server-limits'
import { DashboardServerSmtp } from '@/components/dashboard/dashboard-server-smtp'
import { DocsSceneServerSending } from '@/components/docs/docs-scene-server-sending'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_SETTINGS_SERVER_DESCRIPTION } from '@/constants/dashboard-list-copy'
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
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DOCS_SCENE_SMTP } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneServer } from '@/lib/docs-scenes'
import type { DocsSceneServerProps } from '@/types/types/docs'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Switch } from '@repo/ui/components/switch'
import { useMemo } from 'react'

export function DocsSceneServer({ scene, mark, step }: DocsSceneServerProps) {
  const server = useMemo(() => docsSceneServer(), [])

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
        description={DASHBOARD_SETTINGS_SERVER_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
      >
        <SettingsSection title={DASHBOARD_SERVER_SIGN_UPS_TITLE()}>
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
        <SettingsSection
          title={DASHBOARD_SERVER_SENDING_TITLE()}
          description={DASHBOARD_SERVER_SENDING_DESCRIPTION()}
        >
          <div className={DASHBOARD_SERVER_SENDING_BODY_CLASS}>
            <DocsSceneServerSending saved mark={mark} step={step} />
          </div>
        </SettingsSection>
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
        <DashboardServerSmtp smtp={DOCS_SCENE_SMTP} />
      </ShellPage>
    </DocsSceneWindow>
  )
}
