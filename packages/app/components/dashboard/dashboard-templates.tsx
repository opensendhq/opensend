import {
  DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION,
  DASHBOARD_TEMPLATE_GALLERY_NAME,
  DASHBOARD_TEMPLATE_GALLERY_SUBMIT,
  DASHBOARD_TEMPLATE_GALLERY_TITLE,
} from '@/constants/dashboard-starters'
import {
  DASHBOARD_TEMPLATES_DESCRIPTION,
  DASHBOARD_TEMPLATES_SEARCH_LABEL,
  DASHBOARD_TEMPLATES_SEARCH_PLACEHOLDER,
} from '@/constants/dashboard-list-copy'
import {
  DASHBOARD_STUDIO_DUPLICATE,
  DASHBOARD_TEMPLATE_DUPLICATED_TITLE,
  DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE,
} from '@/constants/dashboard-studio'
import {
  DASHBOARD_TEMPLATE_COLUMNS,
  DASHBOARD_TEMPLATE_STATUS_FILTERS,
} from '@/constants/dashboard-template-lists'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DashboardStarterGallery } from '@/components/dashboard/dashboard-starter-gallery'
import { DashboardRemoveDialog } from '@/components/dashboard/dashboard-remove-dialog'
import { DashboardFilterSelect } from '@/components/dashboard/dashboard-filter-select'
import { DashboardExportMenu } from '@/components/dashboard/dashboard-export-menu'
import { DASHBOARD_FILTER_ALL, dashboardEmpty } from '@/constants/dashboard-lists'
import { DashboardKeyAction } from '@/components/dashboard/dashboard-key-action'
import { DASHBOARD_TEMPLATE_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DashboardRowMenu } from '@/components/dashboard/dashboard-row-menu'
import type { DashboardTemplate } from '@/types/interfaces/dashboard-lists'
import type { DashboardRowAction } from '@/types/interfaces/dashboard-live'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { useDesignSystemCreate } from '@/hooks/use-design-system-create'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DashboardPager } from '@/components/dashboard/dashboard-pager'
import { dashboardActionsColumn } from '@/constants/dashboard-columns'
import { DASHBOARD_PAGE_TITLES } from '@/constants/dashboard-titles'
import { useDashboardFilter } from '@/hooks/use-dashboard-filter'
import { useDashboardExport } from '@/hooks/use-dashboard-export'
import { ShellPage } from '@repo/ui/components/shell/shell-page'
import { CheckCircle, Copy, Trash } from '@phosphor-icons/react'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { SearchField } from '@repo/ui/components/search-field'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { templateRowOf } from '@/lib/dashboard-template-rows'
import { useDashboardList } from '@/hooks/use-dashboard-list'
import { templateFromChoice } from '@/lib/dashboard-starters'
import { SEARCH_TOOLBAR_CLASS } from '@repo/ui/constants/ui'
import { dashboardFilterOf } from '@/lib/dashboard-filters'
import { DataTable } from '@repo/ui/components/data-table'
import { studioExportPage } from '@/lib/dashboard-studio'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { m } from '@repo/messages/paraglide/messages'
import { useEffect, useMemo, useState } from 'react'
import { valuesOf } from '@repo/api/constants/sets'
import { toast } from '@repo/ui/lib/toast'
import { useNavigate } from 'react-router'

export function DashboardTemplates() {
  const templateStatusFilters = useMemo(() => DASHBOARD_TEMPLATE_STATUS_FILTERS(), [])
  const api = useDashboard()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [made, setMade] = useState<string | null>(null)
  const { creating, setCreating } = useDesignSystemCreate()
  const paging = useDashboardList()
  const [status, setStatus] = useDashboardFilter(
    DASHBOARD_LIST_PARAMS.STATUS,
    DASHBOARD_FILTER_ALL,
    DASHBOARD_TEMPLATE_STATUS_FILTERS().map((option) => option.value),
  )
  const [removing, setRemoving] = useState<DashboardTemplate | null>(null)
  const list = useQuery(
    api.templates.list.queryOptions(
      {
        q: paging.search,
        status: dashboardFilterOf(status, valuesOf(DASHBOARD_TEMPLATE_STATUSES)),
        ...paging.window,
      },
      { placeholderData: keepPreviousData, refetchInterval: DASHBOARD_LIVE_MS.SLOW },
    ),
  )
  const exporter = useDashboardExport(DASHBOARD_SCREENS.TEMPLATES, (window) =>
    queryClient
      .query(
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
        queryClient.setQueryData(api.templates.get.queryKey({ id: template.id }), template)
        toast.success(m['dashboard.templates.templateCreated'](), {
          description: m['dashboard.templates.isSavedAsA']({ name: template.name }),
        })
        setMade(template.id)
      },
      onError: dashboardFailed(m['dashboard.templates.templateNotCreated']()),
    }),
  )
  const duplicate = useMutation(
    api.templates.duplicate.mutationOptions({
      onSuccess: (copy) => {
        void refresh()
        toast.success(DASHBOARD_TEMPLATE_DUPLICATED_TITLE(), {
          description: m['dashboard.templates.isSavedAsA2']({ name: copy.name }),
        })
      },
      onError: dashboardFailed(DASHBOARD_TEMPLATE_DUPLICATE_FAILED_TITLE()),
    }),
  )
  const publish = useMutation(
    api.templates.publish.mutationOptions({
      onSuccess: (template) => {
        void refresh()
        toast.success(m['dashboard.templates.templatePublished'](), {
          description: m['dashboard.templates.canBeUsedIn']({ name: template.name }),
        })
      },
      onError: dashboardFailed(m['dashboard.templates.templateNotPublished']()),
    }),
  )
  const remove = useMutation(
    api.templates.remove.mutationOptions({
      onSuccess: () => {
        void refresh()
        toast.success(m['dashboard.templates.templateDeleted'](), {
          description: m['dashboard.templates.emailsAlreadySentWith'](),
        })
        setRemoving(null)
      },
      onError: dashboardFailed(m['dashboard.templates.templateNotDeleted']()),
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
      label: m['dashboard.templates.publish'](),
      icon: CheckCircle,
      reason:
        row.status === DASHBOARD_TEMPLATE_STATUSES.PUBLISHED
          ? m['dashboard.templates.thisTemplateIsAlready']()
          : undefined,
      onSelect: () => publish.mutate({ id: row.id }),
    },
    {
      id: 'duplicate',
      label: DASHBOARD_STUDIO_DUPLICATE(),
      icon: Copy,
      onSelect: () => duplicate.mutate({ id: row.id }),
    },
    {
      id: 'delete',
      label: m['dashboard.templates.delete'](),
      icon: Trash,
      destructive: true,
      onSelect: () => setRemoving(row),
    },
  ]

  return (
    <ShellPage
      title={DASHBOARD_PAGE_TITLES[DASHBOARD_SCREENS.TEMPLATES]?.()}
      description={DASHBOARD_TEMPLATES_DESCRIPTION()}
      contentLabel={m['dashboard.templates.results']()}
      actions={
        <>
          <DashboardExportMenu exporter={exporter} />
          <DashboardKeyAction
            screen={DASHBOARD_SCREENS.TEMPLATES}
            data-demo="new-template"
            onClick={() => setCreating(true)}
          />
        </>
      }
      toolbar={
        <>
          <SearchField
            value={paging.query}
            onChange={paging.setQuery}
            aria-label={DASHBOARD_TEMPLATES_SEARCH_LABEL()}
            placeholder={DASHBOARD_TEMPLATES_SEARCH_PLACEHOLDER()}
            className={SEARCH_TOOLBAR_CLASS}
          />
          <DashboardFilterSelect
            label={m['dashboard.templates.status']()}
            value={status}
            onValueChange={paging.first(setStatus)}
            options={templateStatusFilters}
          />
        </>
      }
    >
      <div className="grid gap-3">
        <DataTable
          items={rows}
          columns={[
            ...DASHBOARD_TEMPLATE_COLUMNS(),
            dashboardActionsColumn<DashboardTemplate>((row) => (
              <DashboardRowMenu
                label={m['dashboard.templates.actionsFor']({ name: row.name })}
                actions={actionsFor(row)}
              />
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
        <DashboardPager
          list={paging}
          total={list.data?.total}
          failed={list.isError}
          noun={m['dashboard.templates.templates']()}
        />
      </div>

      <DashboardStarterGallery
        open={creating}
        onOpenChange={setCreating}
        title={DASHBOARD_TEMPLATE_GALLERY_TITLE()}
        description={DASHBOARD_TEMPLATE_GALLERY_DESCRIPTION()}
        submitLabel={DASHBOARD_TEMPLATE_GALLERY_SUBMIT()}
        namePlaceholder={DASHBOARD_TEMPLATE_GALLERY_NAME()}
        onCreate={(choice) => create.mutateAsync(templateFromChoice(choice))}
      />

      <DashboardRemoveDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={m['dashboard.templates.delete2']({
          value: removing?.name ?? m['dashboard.templates.thisTemplate'](),
        })}
        description={m['dashboard.templates.emailsAlreadySentWith2']()}
        actionLabel={m['dashboard.templates.deleteTemplate']()}
        busy={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate({ id: removing.id })
        }}
      />
    </ShellPage>
  )
}
