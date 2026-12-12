import { DashboardTeamInviteFields } from '@/components/dashboard/dashboard-team-invite-fields'
import { DocsSceneDialog } from '@/components/docs/docs-scene-dialog'
import { DocsSceneSubmit } from '@/components/docs/docs-scene-submit'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import {
  DASHBOARD_SETTINGS_DESCRIPTION,
  DASHBOARD_TEAM_FRAME_TITLE,
  DASHBOARD_TEAM_INVITE,
  DASHBOARD_TEAM_INVITE_SUBMIT,
  DASHBOARD_TEAM_INVITE_TITLE,
  DASHBOARD_TEAM_MEMBERS_TITLE,
  DASHBOARD_TEAM_SEARCH_LABEL,
  DASHBOARD_TEAM_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_SETTINGS_DEFAULT_ROLE,
  DASHBOARD_SETTINGS_INVITE_DESCRIPTION,
  DASHBOARD_SETTINGS_SEATS_UNKNOWN,
} from '@/constants/dashboard-settings'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { DOCS_SCENE_MEMBER_COLUMNS, DOCS_SCENE_MEMBERS } from '@/constants/docs-scene-samples'
import {
  DOCS_SCENE_INVITED_EMAIL,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENES,
} from '@/constants/docs-scenes'
import type { DocsSceneTeamProps } from '@/types/types/docs'
import { UserPlus } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { SearchField } from '@repo/ui/components/search-field'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { useMemo } from 'react'

export function DocsSceneTeam({ scene, mark, step }: DocsSceneTeamProps) {
  const docsSceneMemberColumns = useMemo(() => DOCS_SCENE_MEMBER_COLUMNS(), [])
  const page = (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.SETTINGS]?.()}
      description={DASHBOARD_SETTINGS_DESCRIPTION()}
      className={DOCS_SCENE_PAGE_CLASS}
    >
      <SectionHeading
        title={DASHBOARD_TEAM_MEMBERS_TITLE()}
        description={DASHBOARD_SETTINGS_SEATS_UNKNOWN()}
        action={
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.INVITE} mark={mark} step={step}>
            <Button type="button">
              <UserPlus />
              {DASHBOARD_TEAM_INVITE()}
            </Button>
          </DocsWalkthroughMark>
        }
      />
      <SearchField
        value=""
        onChange={() => undefined}
        shortcut={false}
        aria-label={DASHBOARD_TEAM_SEARCH_LABEL()}
        placeholder={DASHBOARD_TEAM_SEARCH_PLACEHOLDER()}
        className="mb-3 w-full sm:w-72"
      />
      <DataTable
        items={DOCS_SCENE_MEMBERS}
        columns={docsSceneMemberColumns}
        itemKey={(row) => row.id}
        empty={{ title: DASHBOARD_TEAM_MEMBERS_TITLE() }}
      />
    </ShellPage>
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
