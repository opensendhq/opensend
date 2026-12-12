import { DashboardImportPick } from '@/components/dashboard/dashboard-import-pick'
import { DashboardImportReport } from '@/components/dashboard/dashboard-import-report'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_IMPORT_DESCRIPTION,
  DASHBOARD_IMPORT_EARLIER_DESCRIPTION,
  DASHBOARD_IMPORT_EARLIER_TITLE,
  DASHBOARD_IMPORT_KEY_HINT,
  DASHBOARD_IMPORT_KEY_LABEL,
  DASHBOARD_IMPORT_KEY_PLACEHOLDER,
  DASHBOARD_IMPORT_LOOK,
  DASHBOARD_IMPORT_LOOK_AGAIN,
  DASHBOARD_IMPORT_READY_LABEL,
  DASHBOARD_IMPORT_READY_VALUE,
  DASHBOARD_IMPORT_START,
  DASHBOARD_IMPORT_TITLE,
} from '@/constants/dashboard-import'
import { DASHBOARD_SETTINGS_DESCRIPTION } from '@/constants/dashboard-list-copy'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import {
  DOCS_SCENE_KEY_FIELD_CLASS,
  DOCS_SCENE_KEY_ROW_CLASS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENE_RESEND_KEY,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { docsSceneImport, docsSceneInventory } from '@/lib/docs-scenes'
import type { DocsSceneImportProps } from '@/types/types/docs'
import { Button } from '@repo/ui/components/button'
import { PasswordInput } from '@repo/ui/components/password-input'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'

export function DocsSceneImport({ scene, mark, step }: DocsSceneImportProps) {
  const inventory = scene === DOCS_SCENES.IMPORT_PICK ? docsSceneInventory() : null
  const report = scene === DOCS_SCENES.IMPORT_REPORT ? docsSceneImport() : null

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
        description={DASHBOARD_SETTINGS_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
      >
        {report ? (
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.IMPORT_REPORT}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <SettingsSection
              title={DASHBOARD_IMPORT_EARLIER_TITLE()}
              description={DASHBOARD_IMPORT_EARLIER_DESCRIPTION()}
            >
              <DashboardImportReport entry={report} />
            </SettingsSection>
          </DocsWalkthroughMark>
        ) : (
          <SettingsSection title={DASHBOARD_IMPORT_TITLE()} description={DASHBOARD_IMPORT_DESCRIPTION()}>
            <SettingsRow label={DASHBOARD_IMPORT_KEY_LABEL()} hint={DASHBOARD_IMPORT_KEY_HINT()}>
              <div className={DOCS_SCENE_KEY_ROW_CLASS}>
                <div className={DOCS_SCENE_KEY_FIELD_CLASS}>
                  <PasswordInput
                    value={DOCS_SCENE_RESEND_KEY}
                    onChange={() => undefined}
                    placeholder={DASHBOARD_IMPORT_KEY_PLACEHOLDER()}
                    aria-label={DASHBOARD_IMPORT_KEY_LABEL()}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
                <DocsWalkthroughMark id={DOCS_SCENE_MARKS.IMPORT_LOOK} mark={mark} step={step}>
                  <Button type="button" variant="outline">
                    {inventory ? DASHBOARD_IMPORT_LOOK_AGAIN() : DASHBOARD_IMPORT_LOOK()}
                  </Button>
                </DocsWalkthroughMark>
              </div>
            </SettingsRow>
            {inventory ? (
              <>
                <DashboardImportPick
                  inventory={inventory}
                  picked={inventory.resources
                    .filter((entry) => entry.importable)
                    .map((entry) => entry.resource)}
                  onPick={() => undefined}
                />
                <SettingsRow
                  label={DASHBOARD_IMPORT_READY_LABEL()}
                  value={DASHBOARD_IMPORT_READY_VALUE()}
                  action={
                    <DocsWalkthroughMark id={DOCS_SCENE_MARKS.IMPORT_START} mark={mark} step={step}>
                      <Button type="button">{DASHBOARD_IMPORT_START()}</Button>
                    </DocsWalkthroughMark>
                  }
                />
              </>
            ) : null}
          </SettingsSection>
        )}
      </ShellPage>
    </DocsSceneWindow>
  )
}
