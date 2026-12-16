import { DashboardRecordValue } from '@/components/dashboard/dashboard-record-value'
import { DocsSceneWindow } from '@/components/docs/docs-scene-window'
import { DocsWalkthroughMark } from '@/components/docs/docs-walkthrough-mark'
import { DASHBOARD_RECORD_COLUMNS, DASHBOARD_RECORDS } from '@/constants/dashboard'
import {
  DASHBOARD_DOMAIN_CHECK_AGAIN,
  DASHBOARD_DOMAIN_DESCRIPTION,
  DASHBOARD_DOMAIN_EYEBROW,
  DASHBOARD_DOMAIN_RECORDS_DESCRIPTION,
  DASHBOARD_DOMAIN_RECORDS_EMPTY,
  DASHBOARD_DOMAIN_RECORDS_MISSING,
  DASHBOARD_DOMAIN_RECORDS_TITLE,
  DASHBOARD_DOMAIN_CLICK_TRACKING,
  DASHBOARD_DOMAIN_CLICK_TRACKING_HINT,
  DASHBOARD_DOMAIN_OPEN_TRACKING,
  DASHBOARD_DOMAIN_OPEN_TRACKING_HINT,
  DASHBOARD_DOMAIN_TITLE_CLASS,
  DASHBOARD_DOMAIN_TRACKING_DESCRIPTION,
  DASHBOARD_DOMAIN_TRACKING_TITLE,
} from '@/constants/dashboard-domain-copy'
import { DASHBOARD_DOMAIN_LOOKS, DASHBOARD_PAGE_STACK_CLASS } from '@/constants/dashboard-live'
import {
  DOCS_SCENE_DOMAIN,
  DOCS_SCENE_MARKS,
  DOCS_SCENE_PAGE_CLASS,
  DOCS_SCENE_VALUE_COLUMN,
  DOCS_SCENES,
  DOCS_WALKTHROUGH_BLOCK_MARK_CLASS,
} from '@/constants/docs-scenes'
import type { DashboardRecord } from '@/types/interfaces/dashboard'
import type { DocsSceneDomainProps } from '@/types/types/docs'
import { ArrowsClockwise, Info } from '@phosphor-icons/react'
import { DASHBOARD_DOMAIN_TABS, dashboardDomainTabItems } from '@/constants/dashboard-domain-tabs'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs } from '@repo/ui/components/page-tabs'
import { DASHBOARD_DOMAIN_STATUSES } from '@repo/api/constants/dashboard-sets'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { DataTable } from '@repo/ui/components/data-table'
import { Notice } from '@repo/ui/components/notice'
import { SectionHeading } from '@repo/ui/components/section-heading'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { Switch } from '@repo/ui/components/switch'

export function DocsSceneDomain({ scene, mark, step }: DocsSceneDomainProps) {
  const tracking = scene === DOCS_SCENES.DOMAIN_TRACKING
  const verified = tracking || scene === DOCS_SCENES.DOMAIN_VERIFIED
  const look =
    DASHBOARD_DOMAIN_LOOKS()[
      verified ? DASHBOARD_DOMAIN_STATUSES.VERIFIED : DASHBOARD_DOMAIN_STATUSES.PENDING
    ]
  const records = DASHBOARD_RECORDS().map((row) => ({
    ...row,
    status: look.badge,
    statusLabel: look.label,
  }))
  const copying = mark === DOCS_SCENE_MARKS.DNS_RECORDS
  const columns = DASHBOARD_RECORD_COLUMNS().map((column) =>
    column.id === DOCS_SCENE_VALUE_COLUMN
      ? {
          ...column,
          cell: (row: DashboardRecord) => (
            <DashboardRecordValue value={row.value} reveal={!copying} />
          ),
        }
      : column,
  )

  return (
    <DocsSceneWindow scene={scene}>
      <ShellPage
        eyebrow={DASHBOARD_DOMAIN_EYEBROW()}
        description={DASHBOARD_DOMAIN_DESCRIPTION()}
        className={DOCS_SCENE_PAGE_CLASS}
        title={
          <span className={DASHBOARD_DOMAIN_TITLE_CLASS}>
            {DOCS_SCENE_DOMAIN}
            <Badge variant={look.badge}>{look.label}</Badge>
          </span>
        }
        actions={
          <DocsWalkthroughMark id={DOCS_SCENE_MARKS.CHECK_DOMAIN} mark={mark} step={step}>
            <Button type="button" size="sm" variant="outline">
              <ArrowsClockwise />
              {DASHBOARD_DOMAIN_CHECK_AGAIN()}
            </Button>
          </DocsWalkthroughMark>
        }
        tabs={
          <PageTabs
            aria-label={m['dashboard.domainTabs.label']()}
            value={tracking ? DASHBOARD_DOMAIN_TABS.SETTINGS : DASHBOARD_DOMAIN_TABS.DNS}
            items={dashboardDomainTabItems('')}
          />
        }
      >
        <div className={DASHBOARD_PAGE_STACK_CLASS}>
          {verified ? null : (
            <Notice tone="warn" icon={Info}>
              {DASHBOARD_DOMAIN_RECORDS_MISSING()}
            </Notice>
          )}
          {tracking ? null : (
            <DocsWalkthroughMark
              id={DOCS_SCENE_MARKS.DNS_RECORDS}
              mark={mark}
              step={step}
              className={DOCS_WALKTHROUGH_BLOCK_MARK_CLASS}
            >
              <SectionHeading
                title={DASHBOARD_DOMAIN_RECORDS_TITLE()}
                description={DASHBOARD_DOMAIN_RECORDS_DESCRIPTION()}
              />
              <DataTable
                items={records}
                columns={columns}
                itemKey={(row) => row.id}
                empty={{ title: DASHBOARD_DOMAIN_RECORDS_EMPTY() }}
              />
            </DocsWalkthroughMark>
          )}
          {tracking ? (
            <SettingsSection
              title={DASHBOARD_DOMAIN_TRACKING_TITLE()}
              description={DASHBOARD_DOMAIN_TRACKING_DESCRIPTION()}
              className="mb-0"
            >
              <SettingsRow
                label={DASHBOARD_DOMAIN_OPEN_TRACKING()}
                hint={DASHBOARD_DOMAIN_OPEN_TRACKING_HINT()}
                action={
                  <DocsWalkthroughMark id={DOCS_SCENE_MARKS.OPEN_TRACKING} mark={mark} step={step}>
                    <Switch checked aria-label={DASHBOARD_DOMAIN_OPEN_TRACKING()} />
                  </DocsWalkthroughMark>
                }
              />
              <SettingsRow
                label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
                hint={DASHBOARD_DOMAIN_CLICK_TRACKING_HINT()}
                action={
                  <DocsWalkthroughMark id={DOCS_SCENE_MARKS.CLICK_TRACKING} mark={mark} step={step}>
                    <Switch
                      checked={mark === DOCS_SCENE_MARKS.CLICK_TRACKING}
                      aria-label={DASHBOARD_DOMAIN_CLICK_TRACKING()}
                    />
                  </DocsWalkthroughMark>
                }
              />
            </SettingsSection>
          ) : null}
        </div>
      </ShellPage>
    </DocsSceneWindow>
  )
}
