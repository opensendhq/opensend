import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { studioExportPage } from '@/lib/dashboard-studio'
import {
  DASHBOARD_FILTER_ALL,
  DASHBOARD_TEMPLATE_COLUMNS,
  DASHBOARD_TEMPLATE_LOOKS,
  DASHBOARD_TEMPLATE_STATUS_FILTERS,
  DASHBOARD_VIEW_ITEMS,
  DASHBOARD_VIEWS,
  dashboardEmpty,
} from '@/constants/dashboard-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardStarterGallery } from '@/components/dashboard/dashboard-starter-gallery'
import {
  DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION,
  DASHBOARD_TEMPLATE_GALLERY_NAME,
  DASHBOARD_TEMPLATE_GALLERY_SUBMIT,
  DASHBOARD_TEMPLATE_GALLERY_TITLE,
} from '@/constants/dashboard-starters'
import { templateFromChoice } from '@/lib/dashboard-starters'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardTemplate } from '@/types/interfaces/dashboard-lists'
import type { DashboardRowAction } from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardFilterOf, templateRowOf } from '@/lib/dashboard-rows'
import { SegmentedToggle } from '@repo/ui/components/segmented-toggle'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import type { DashboardView } from '@/types/types/dashboard-lists'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { SearchField } from '@repo/ui/components/search-field'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { DashboardTemplateThumb } from '@/components/dashboard/dashboard-template-thumb'
import { ThumbCard } from '@repo/ui/components/thumb-card'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { DataTable } from '@repo/ui/components/data-table'
import { CheckCircle, Copy, Trash } from '@phosphor-icons/react'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { EMPTY_SLOT_SIZES, SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { valuesOf } from '@repo/api/constants/sets'
import { Badge } from '@repo/ui/components/badge'
import { toast } from '@repo/ui/lib/toast'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  DASHBOARD_STUDIO_DUPLICATE,
  DASHBOARD_TEMPLATE_DUPLICATED_TITLE,
  DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE,
} from '@/constants/dashboard-studio'

export function DashboardTemplates() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [made, setMade] = useState<string | null>(null)
  const { creating, setCreating } = useDesignSystemCreate()
  const paging = useDashboardList()
  const [status, setStatus] = useState(DASHBOARD_FILTER_ALL)
  const [view, setView] = useState<DashboardView>(DASHBOARD_VIEWS.GRID)
  const [removing, setRemoving] = useState<DashboardTemplate | null>(null)
  const list = useQuery(
    api.templates.list.queryOptions(
      {
        q: paging.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_TEMPLATE_STATUSES)),
        ...paging.window,
      },
      { placeholderData: keepPreviousData },
    ),
  )
  const exporter = useDashboardExport(DASHBOARD_SCREENS.TEMPLATES, (window) =>
    queryClient
      .fetchQuery(
        api.templates.list.queryOptions({
          q: paging.search,
          status: dashboardFilterOf(status, valuesOf(DASHBOARD_TEMPLATE_STATUSES)),
          limit: window.limit,
          offset: window.offset,
        }),
      )
      .then(studioExportPage),
  )
  const refresh = () => queryClient.invalidateQueries(api.templates.pathFilter())
  const create = useMutation(
    api.templates.create.mutationOptions({
      onSuccess: (template) => {
        void refresh()
        toast.success('Template created', {
          description: `${template.name} is saved as a draft.`,
        })
        setMade(template.id)
      },
      onError: dashboardFailed('Template not created'),
    }),
  )
  const duplicate = useMutation(
    api.templates.duplicate.mutationOptions({
      onSuccess: (copy) => {
        void refresh()
        toast.success(DASHBOARD_TEMPLATE_DUPLICATED_TITLE, {
          description: `${copy.name} is saved as a draft.`,
        })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE),
    }),
  )
  const publish = useMutation(
    api.templates.publish.mutationOptions({
      onSuccess: (template) => {
        void refresh()
        toast.success('Template published', {
          description: `${template.name} can be used in emails now.`,
        })
      },
      onError: dashboardFailed('Template not published'),
    }),
  )
  const remove = useMutation(
    api.templates.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success('Template deleted', {
          description: 'Emails already sent with it keep their content.',
        })
        setRemoving(null)
      },
      onError: dashboardFailed('Template not deleted'),
    }),
  )
  const rows = list.data?.data.map(templateRowOf)
  useEffect(() => {
    if (!made || creating) return
    void navigate(dashboardPath(DASHBOARD_SCREENS.TEMPLATE, made), { viewTransition: true })
  }, [made, creating, navigate])

  const narrowed = Boolean(paging.search) || status !== DASHBOARD_FILTER_ALL
  const empty = dashboardEmpty(DASHBOARD_SCREENS.TEMPLATES, narrowed, () => setCreating(true))

  const actionsFor = (row: DashboardTemplate): DashboardRowAction[] => [
    {
      id: 'publish',
      label: 'Publish',
      icon: CheckCircle,
      reason:
        row.status === DASHBOARD_TEMPLATE_STATUSES.PUBLISHED
          ? 'This template is already published.'
          : undefined,
      onSelect: () => publish.mutate({ id: row.id }),
    },
    {
      id: 'duplicate',
      label: DASHBOARD_STUDIO_DUPLICATE,
      icon: Copy,
      onSelect: () => duplicate.mutate({ id: row.id }),
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: Trash,
      destructive: true,
      onSelect: () => setRemoving(row),
    },
  ]

  return (
    <ShellPage
      title="Templates"
      description="Reusable layouts for your emails."
      contentLabel="Results"
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.TEMPLATES}
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={paging.query}
            onChange={paging.setQuery}
            aria-label="Search templates"
            placeholder="Search by name or alias"
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label="Status"
            value={status}
            onValueChange={paging.first(setStatus)}
            options={DASHBOARD_TEMPLATE_STATUS_FILTERS}
          />
          <SegmentedToggle
            items={DASHBOARD_VIEW_ITEMS}
            iconOnly
            value={view}
            onValueChange={setView}
            aria-label="View"
          />
        </>
      }
    >
      <div className="grid gap-3">
        {view === DASHBOARD_VIEWS.LIST || list.isPending || list.isError ? (
          <DataTable
            items={rows}
            columns={[
              ...DASHBOARD_TEMPLATE_COLUMNS,
              dashboardActionsColumn<DashboardTemplate>((row) => (
                <DashboardRowMenu label={`Actions for ${row.name}`} actions={actionsFor(row)} />
              )),
            ]}
            itemKey={(row) => row.id}
            isLoading={list.isPending}
            isError={list.isError}
            onRetry={() => void list.refetch()}
            rowHref={(row) => dashboardPath(DASHBOARD_SCREENS.TEMPLATE, row.id)}
            rowLabel={(row) => row.name}
            empty={empty}
          />
        ) : rows?.length ? (
          <div className="@container">
            <div className="@md:grid-cols-2 @3xl:grid-cols-3 grid gap-x-4 gap-y-6">
              {rows.map((row) => (
                <ThumbCard
                  key={row.id}
                  title={row.name}
                  caption={row.alias}
                  href={dashboardPath(DASHBOARD_SCREENS.TEMPLATE, row.id)}
                  meta={
                    <span className="flex items-center gap-1">
                      <Badge variant={DASHBOARD_TEMPLATE_LOOKS[row.status].badge}>
                        {DASHBOARD_TEMPLATE_LOOKS[row.status].label}
                      </Badge>
                      <DashboardRowMenu
                        label={`Actions for ${row.name}`}
                        actions={actionsFor(row)}
                      />
                    </span>
                  }
                >
                  <DashboardTemplateThumb template={row} />
                </ThumbCard>
              ))}
            </div>
          </div>
        ) : (
          <EmptySlot
            framed
            tone={empty.tone}
            icon={empty.icon}
            title={empty.title}
            description={empty.description}
            action={empty.action}
            size={narrowed ? EMPTY_SLOT_SIZES.COMPACT : EMPTY_SLOT_SIZES.DEFAULT}
            className="rounded-xl"
          />
        )}
        <DashboardPager
          list={paging}
          total={list.data?.total}
          failed={list.isError}
          noun="templates"
        />
      </div>

      <DashboardStarterGallery
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_TEMPLATE_GALLERY_TITLE}
        description={DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION}
        submitLabel={DASHBOARD_TEMPLATE_GALLERY_SUBMIT}
        namePlaceholder={DASHBOARD_TEMPLATE_GALLERY_NAME}
        onCreate={(choice) => create.mutateAsync(templateFromChoice(choice))}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={`Delete ${removing?.name ?? 'this template'}?`}
        description="Emails already sent with it keep their content. This cannot be undone."
        actionLabel="Delete template"
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
