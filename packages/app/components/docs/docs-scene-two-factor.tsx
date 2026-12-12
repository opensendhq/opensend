import { DashboardTwoFactorSetupFields } from '@/components/dashboard/dashboard-two-factor-setup-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import { DASHBOARD_SETTINGS_DESCRIPTION } from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_PROFILE_DESCRIPTION,
  DASHBOARD_PROFILE_TITLE,
} from '@/constants/dashboard-profile'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DASHBOARD_SECURITY_CONFIRM_ACTION,
  DASHBOARD_SECURITY_OPTIONAL,
  DASHBOARD_SECURITY_RULE_HINT,
  DASHBOARD_SECURITY_RULE_LABEL,
  DASHBOARD_TWO_FACTOR_APP_LABEL,
  DASHBOARD_TWO_FACTOR_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_OFF,
  DASHBOARD_TWO_FACTOR_OFF_VALUE,
  DASHBOARD_TWO_FACTOR_SET_UP,
  DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION,
  DASHBOARD_TWO_FACTOR_SETUP_TITLE,
  DASHBOARD_TWO_FACTOR_TITLE,
  DASHBOARD_TWO_FACTOR_TURN_ON,
} from '@/constants/dashboard-two-factor'
import { DOCS_SCENE_TWO_FACTOR_STATE } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DocsSceneTwoFactorProps } from '@/types/types/docs'
import { ShieldCheck } from '@phosphor-icons/react'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function DocsSceneTwoFactor({ scene, mark, step }: DocsSceneTwoFactorProps) {
  if (scene === DOCS_SCENES.SECURITY) {
    return (
      <DocsSceneWindow scene={scene}>
        <ShellPage
          title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
          description={DASHBOARD_SETTINGS_DESCRIPTION()}
          className={DOCS_SCENE_PAGE_CLASS}
        >
          <SettingsSection
            title={DASHBOARD_TWO_FACTOR_TITLE()}
            description={DASHBOARD_TWO_FACTOR_DESCRIPTION()}
          >
            <SettingsRow
              label={DASHBOARD_SECURITY_RULE_LABEL()}
              icon={ShieldCheck}
              hint={DASHBOARD_SECURITY_RULE_HINT()}
              badge={<Badge variant="outlineMuted">{DASHBOARD_SECURITY_OPTIONAL()}</Badge>}
              action={
                <DocsWalkthroughMark
                  id={DOCS_SCENE_MARKS.REQUIRE_TWO_FACTOR}
                  mark={mark}
                  step={step}
                >
                  <Button type="button" size="sm" variant="outline">
                    {DASHBOARD_SECURITY_CONFIRM_ACTION()}
                  </Button>
                </DocsWalkthroughMark>
              }
            />
          </SettingsSection>
        </ShellPage>
      </DocsSceneWindow>
    )
  }

  const page = (
    <ShellPage
      title={DASHBOARD_PROFILE_TITLE()}
      description={DASHBOARD_PROFILE_DESCRIPTION()}
      className={DOCS_SCENE_PAGE_CLASS}
    >
      <SettingsSection title={DASHBOARD_TWO_FACTOR_TITLE()} description={DASHBOARD_TWO_FACTOR_DESCRIPTION()}>
        <SettingsRow
          label={DASHBOARD_TWO_FACTOR_APP_LABEL()}
          icon={ShieldCheck}
          badge={<Badge variant="outlineMuted">{DASHBOARD_TWO_FACTOR_OFF()}</Badge>}
          value={DASHBOARD_TWO_FACTOR_OFF_VALUE()}
          action={
            <DocsWalkthroughMark id={DOCS_SCENE_MARKS.TWO_FACTOR_ON} mark={mark} step={step}>
              <Button type="button" size="sm">
                {DASHBOARD_TWO_FACTOR_SET_UP()}
              </Button>
            </DocsWalkthroughMark>
          }
        />
      </SettingsSection>
    </ShellPage>
  )

  if (scene === DOCS_SCENES.TWO_FACTOR) {
    return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>
  }

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={DASHBOARD_TWO_FACTOR_TITLE()}
        title={DASHBOARD_TWO_FACTOR_SETUP_TITLE()}
        description={DASHBOARD_TWO_FACTOR_SETUP_DESCRIPTION()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.TWO_FACTOR_CONFIRM}
            label={DASHBOARD_TWO_FACTOR_TURN_ON()}
            mark={mark}
            step={step}
          />
        }
      >
        <DocsWalkthroughMark
          id={DOCS_SCENE_MARKS.TWO_FACTOR_SETUP}
          mark={mark}
          step={step}
          className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
        >
          <DashboardTwoFactorSetupFields state={DOCS_SCENE_TWO_FACTOR_STATE} />
        </DocsWalkthroughMark>
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
