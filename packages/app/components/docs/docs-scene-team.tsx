import { DashboardSettingsTeamToolbar } from '@/components/dashboard/dashboard-settings-team-toolbar'
import { DashboardTeamInviteFields } from '@/components/dashboard/dashboard-team-invite-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneSettingsPage } from '@/components/docs/docs-scene-settings-page'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SETTINGS_TAB_IDS } from '@/constants/dashboard'
import {
  DASHBOARD_TEAM_FRAME_TITLE,
  DASHBOARD_TEAM_INVITE,
  DASHBOARD_TEAM_INVITE_SUBMIT,
  DASHBOARD_TEAM_INVITE_TITLE,
  DASHBOARD_TEAM_MEMBERS_TITLE,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_SETTINGS_DEFAULT_ROLE,
  DASHBOARD_SETTINGS_INVITE_DESCRIPTION,
} from '@/constants/dashboard-settings'
import {
  DOCS_SCENE_MEMBER_COLUMNS,
  DOCS_SCENE_MEMBERS,
  DOCS_SCENE_TEAM_FILTERS,
} from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_INVITED_EMAIL,
  DOCS_SCENE_MARKS,
  DOCS_SCENES,
} from '@/constants/docs-scenes'
import type { DocsSceneTeamProps } from '@/types/types/docs'
import { UserPlus } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DocsSceneTeam({ scene, mark, step }: DocsSceneTeamProps) {
  const docsSceneMemberColumns = useMemo(() => DOCS_SCENE_MEMBER_COLUMNS(), [])
  const page = (
    <DocsSceneSettingsPage
      tab={DASHBOARD_SETTINGS_TAB_IDS.TEAM}
      actions={
        <DocsWalkthroughMark id={DOCS_SCENE_MARKS.INVITE} mark={mark} step={step}>
          <Button type="button" size="sm">
            <UserPlus />
            {DASHBOARD_TEAM_INVITE()}
          </Button>
        </DocsWalkthroughMark>
      }
      toolbar={<DashboardSettingsTeamToolbar filters={DOCS_SCENE_TEAM_FILTERS} shortcut={false} />}
    >
      <DataTable
        items={DOCS_SCENE_MEMBERS}
        columns={docsSceneMemberColumns}
        itemKey={(row) => row.id}
        empty={{ title: DASHBOARD_TEAM_MEMBERS_TITLE() }}
      />
    </DocsSceneSettingsPage>
  )

  if (scene === DOCS_SCENES.TEAM) return <DocsSceneWindow scene={scene}>{page}</DocsSceneWindow>

  return (
    <DocsSceneWindow scene={scene}>
      <DocsSceneDialog
        frameTitle={DASHBOARD_TEAM_FRAME_TITLE()}
        title={DASHBOARD_TEAM_INVITE_TITLE()}
        description={DASHBOARD_SETTINGS_INVITE_DESCRIPTION()}
        page={page}
        actions={
          <DocsSceneSubmit
            id={DOCS_SCENE_MARKS.INVITE_SUBMIT}
            label={DASHBOARD_TEAM_INVITE_SUBMIT()}
            mark={mark}
            step={step}
          />
        }
      >
        <DashboardTeamInviteFields
          email={DOCS_SCENE_INVITED_EMAIL}
          role={DASHBOARD_SETTINGS_DEFAULT_ROLE}
          problem=""
          autoFocus={false}
          onEmail={() => undefined}
          onRole={() => undefined}
        />
      </DocsSceneDialog>
    </DocsSceneWindow>
  )
}
