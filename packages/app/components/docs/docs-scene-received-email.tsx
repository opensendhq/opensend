import { DashboardFactsCard } from '@/components/dashboard/dashboard-facts-card'
import { DashboardReceivedFilesTable } from '@/components/dashboard/dashboard-received-files-table'
import { DashboardMessageTabs } from '@/components/dashboard/dashboard-message-tabs'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import {
  DASHBOARD_RECEIVED_DANGER_TITLE,
  DASHBOARD_RECEIVED_EMAIL_DESCRIPTION,
  DASHBOARD_RECEIVED_EMAIL_EYEBROW,
  DASHBOARD_RECEIVED_REMOVE_ACTION,
  DASHBOARD_RECEIVED_REMOVE_HINT,
  DASHBOARD_RECEIVED_REMOVE_LABEL,
} from '@/constants/dashboard-mail-copy'
import { DOCS_SCENE_RECEIVED_FACTS } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_FACT_COLUMNS,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import { SITE_INBOUND_EMAIL_FILES, SITE_INBOUND_FILE_COLUMNS } from '@/constants/site-inbound'
import { SITE_INBOUND_EMAIL_HTML, SITE_INBOUND_EMAIL_SUBJECT } from '@/constants/site-inbound-mail'
import type { DocsSceneReceivedEmailProps } from '@/types/types/docs'
import { Trash } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useMemo } from 'react'

export function DocsSceneReceivedEmail({ scene, mark, step }: DocsSceneReceivedEmailProps) {
  const siteInboundFileColumns = useMemo(() => SITE_INBOUND_FILE_COLUMNS(), [])
  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={DASHBOARD_RECEIVED_EMAIL_EYEBROW()}
        description={DASHBOARD_RECEIVED_EMAIL_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
        title={SITE_INBOUND_EMAIL_SUBJECT}
      >
        <div className={DASHBOARD_PAGE_STACK_CLASS}>
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.RECEIVED_FACTS}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DashboardFactsCard
              items={DOCS_SCENE_RECEIVED_FACTS()}
              columns={DOCS_SCENE_FACT_COLUMNS}
            />
          </DocsWalkthroughMark>
          <DocsWalkthroughMark
            id={DOCS_SCENE_MARKS.RECEIVED_FILES}
            mark={mark}
            step={step}
            className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
          >
            <DashboardReceivedFilesTable
              files={SITE_INBOUND_EMAIL_FILES}
              loading={false}
              asking={null}
              onDownload={() => undefined}
              onRemove={() => undefined}
              columns={siteInboundFileColumns}
            />
          </DocsWalkthroughMark>
          <DashboardMessageTabs
            subject={SITE_INBOUND_EMAIL_SUBJECT}
            html={SITE_INBOUND_EMAIL_HTML}
            text=""
            source={undefined}
          />
          <SettingsSection title={DASHBOARD_RECEIVED_DANGER_TITLE()} className="mb-0">
            <SettingsRow
              label={DASHBOARD_RECEIVED_REMOVE_LABEL()}
              hint={DASHBOARD_RECEIVED_REMOVE_HINT()}
              action={
                <DocsWalkthroughMark id={DOCS_SCENE_MARKS.RECEIVED_DELETE} mark={mark} step={step}>
                  <Button type="button" size="sm" variant="destructiveOutline">
                    <Trash />
                    {DASHBOARD_RECEIVED_REMOVE_ACTION()}
                  </Button>
                </DocsWalkthroughMark>
              }
            />
          </SettingsSection>
        </div>
      </ShellPage>
    </DocsSceneWindow>
  )
}
