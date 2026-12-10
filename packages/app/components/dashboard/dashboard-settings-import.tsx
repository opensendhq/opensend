import {
  DASHBOARD_IMPORT_ACTIVE,
  DASHBOARD_IMPORT_DESCRIPTION,
  DASHBOARD_IMPORT_EARLIER_DESCRIPTION,
  DASHBOARD_IMPORT_EARLIER_TITLE,
  DASHBOARD_IMPORT_KEY_HINT,
  DASHBOARD_IMPORT_KEY_LABEL,
  DASHBOARD_IMPORT_KEY_PLACEHOLDER,
  DASHBOARD_IMPORT_KEY_PROBLEM,
  DASHBOARD_IMPORT_LIST_LIMIT,
  DASHBOARD_IMPORT_LOOK,
  DASHBOARD_IMPORT_LOOK_AGAIN,
  DASHBOARD_IMPORT_POLL_MS,
  DASHBOARD_IMPORT_READY_LABEL,
  DASHBOARD_IMPORT_READY_VALUE,
  DASHBOARD_IMPORT_START,
  DASHBOARD_IMPORT_STATUS_DETAILS,
  DASHBOARD_IMPORT_TITLE,
  dashboardImportTotal,
} from '@/constants/dashboard-import'
import type {
  DashboardApiImport,
  DashboardApiInventory,
} from '@/types/types/dashboard-api'
import { DashboardImportReport } from '@/components/dashboard/dashboard-import-report'
import type { DashboardImportResource } from '@repo/api/types/types/dashboard-sets'
import { DashboardImportPick } from '@/components/dashboard/dashboard-import-pick'
import { SettingsSection } from '@repo/ui/components/settings/settings-section'
import { DASHBOARD_IMPORT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_FOREIGN_KEY } from '@repo/api/constants/dashboard'
import { FieldError } from '@repo/ui/components/field'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { SettingsRow } from '@repo/ui/components/settings/settings-row'
import { PasswordInput } from '@repo/ui/components/password-input'
import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import { dashboardFailed } from '@/lib/dashboard-toasts'
import { dashboardAgo } from '@/lib/dashboard-format'
import { Button } from '@repo/ui/components/button'
import { Badge } from '@repo/ui/components/badge'
import { useId, useState } from 'react'
import { toast } from '@repo/ui/lib/toast'

const isActive = (entry: DashboardApiImport | undefined): boolean =>
  entry !== undefined && DASHBOARD_IMPORT_ACTIVE.includes(entry.status)

export function DashboardSettingsImport() {
  const api = useDashboard()
  const queryClient = useQueryClient()
  const problemId = useId()
  const [key, setKey] = useState('')
  const [problem, setProblem] = useState('')
  const [inventory, setInventory] = useState<DashboardApiInventory | null>(null)
  const [picked, setPicked] = useState<DashboardImportResource[]>([])
  const [started, setStarted] = useState<string | null>(null)
  const [opened, setOpened] = useState<string | null>(null)

  const list = useQuery(
    api.imports.list.queryOptions(
      { limit: DASHBOARD_IMPORT_LIST_LIMIT },
      {
        refetchInterval: (query) =>
          query.state.data?.data.some(isActive) ? DASHBOARD_IMPORT_POLL_MS : DASHBOARD_LIVE_MS.SLOW,
      },
    ),
  )
  const running = list.data?.data.find(isActive)
  const watchedId = started ?? running?.id ?? null
  const watched = useQuery(
    api.imports.get.queryOptions(
      { id: watchedId ?? '' },
      {
        enabled: watchedId !== null,
        refetchInterval: (query) => (isActive(query.state.data) ? DASHBOARD_IMPORT_POLL_MS : false),
      },
    ),
  )
  const current = watched.data

  const follow = async (id: string): Promise<void> => {
    for (;;) {
      await new Promise((resolve) => setTimeout(resolve, DASHBOARD_IMPORT_POLL_MS))
      const entry = await queryClient.fetchQuery(
        api.imports.get.queryOptions({ id }, { staleTime: 0 }),
      )
      if (isActive(entry)) continue
      setStarted(null)
      setOpened(id)
      void queryClient.invalidateQueries()
      if (entry.status === DASHBOARD_IMPORT_STATUSES.COMPLETED) {
        toast.success('Import finished', {
          description: `${dashboardImportTotal(entry.report)}. The report says what to do next.`,
        })
      }
      if (entry.status === DASHBOARD_IMPORT_STATUSES.FAILED) {
        toast.error('Import failed', {
          description: entry.error ?? 'What it brought over before that is kept.',
        })
      }
      return
    }
  }

  const inspect = useMutation(
    api.imports.inspect.mutationOptions({
      onSuccess: (found) => {
        setInventory(found)
        setPicked(found.resources.flatMap((entry) => (entry.importable ? [entry.resource] : [])))
      },
      onError: dashboardFailed('Account not read'),
    }),
  )
  const create = useMutation(
    api.imports.create.mutationOptions({
      onSuccess: (made) => {
        setStarted(made.id)
        void follow(made.id).catch(() => setStarted(null))
        setInventory(null)
        setKey('')
        void queryClient.invalidateQueries(api.imports.pathFilter())
        toast.success('Import started', {
          description: 'It runs in the background. You can leave this page.',
        })
      },
      onError: dashboardFailed('Import not started'),
    }),
  )
  const cancel = useMutation(
    api.imports.cancel.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries(api.imports.pathFilter())
        toast.success('Import canceled', {
          description: 'What it already brought over stays.',
        })
      },
      onError: dashboardFailed('Import not canceled'),
    }),
  )

  const secret = key.trim()
  const busy = isActive(current) || running !== undefined
  const look = () => {
    if (!secret || inspect.isPending) return
    if (!DASHBOARD_FOREIGN_KEY.test(secret)) {
      setProblem(DASHBOARD_IMPORT_KEY_PROBLEM)
      return
    }
    inspect.mutate({ apiKey: secret })
  }
  const start = () => {
    if (!secret || picked.length === 0 || create.isPending) return
    create.mutate({ apiKey: secret, resources: picked })
  }
  const pick = (resource: DashboardImportResource, on: boolean) =>
    setPicked((held) => (on ? [...held, resource] : held.filter((entry) => entry !== resource)))
  const earlier = (list.data?.data ?? []).filter((entry) => !isActive(entry))

  return (
    <div className="flex flex-col">
      {current && isActive(current) ? (
        <SettingsSection
          title="Running now"
          description="It goes on if you leave."
          action={
            <Button
              type="button"
              variant="outline"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate({ id: current.id })}
            >
              Cancel import
            </Button>
          }
        >
          <DashboardImportReport entry={current} />
        </SettingsSection>
      ) : null}

      {busy ? null : (
        <SettingsSection
          title={DASHBOARD_IMPORT_TITLE}
          description={DASHBOARD_IMPORT_DESCRIPTION}
        >
          <SettingsRow label={DASHBOARD_IMPORT_KEY_LABEL} hint={DASHBOARD_IMPORT_KEY_HINT}>
            <form
              noValidate
              className="flex flex-wrap items-start gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                look()
              }}
            >
              <div className="w-full sm:w-96">
                <PasswordInput
                  value={key}
                  onChange={(event) => {
                    setKey(event.target.value)
                    setInventory(null)
                    setProblem('')
                  }}
                  placeholder={DASHBOARD_IMPORT_KEY_PLACEHOLDER}
                  aria-label={DASHBOARD_IMPORT_KEY_LABEL}
                  aria-invalid={problem ? true : undefined}
                  aria-describedby={problemId}
                  autoComplete="off"
                  spellCheck={false}
                />
                <FieldError id={problemId} message={problem} collapse />
              </div>
              <Button
                type="submit"
                variant="outline"
                data-demo="import-look"
                disabled={!secret || inspect.isPending}
              >
                {inventory ? DASHBOARD_IMPORT_LOOK_AGAIN : DASHBOARD_IMPORT_LOOK}
              </Button>
            </form>
          </SettingsRow>
          {inventory ? (
            <>
              <DashboardImportPick inventory={inventory} picked={picked} onPick={pick} />
              <SettingsRow
                label={DASHBOARD_IMPORT_READY_LABEL}
                value={DASHBOARD_IMPORT_READY_VALUE}
                action={
                  <Button
                    type="button"
                    data-demo="import-start"
                    disabled={picked.length === 0 || create.isPending}
                    onClick={start}
                  >
                    {DASHBOARD_IMPORT_START}
                  </Button>
                }
              />
            </>
          ) : null}
        </SettingsSection>
      )}

      {earlier.length > 0 ? (
        <SettingsSection
          title={DASHBOARD_IMPORT_EARLIER_TITLE}
          description={DASHBOARD_IMPORT_EARLIER_DESCRIPTION}
        >
          {earlier.map((entry) => (
            <div key={entry.id}>
              <SettingsRow
                label={`Resend, ${dashboardAgo(entry.createdAt)}`}
                value={entry.error ?? dashboardImportTotal(entry.report)}
                badge={
                  <Badge variant={DASHBOARD_IMPORT_STATUS_DETAILS[entry.status].variant}>
                    {DASHBOARD_IMPORT_STATUS_DETAILS[entry.status].label}
                  </Badge>
                }
                action={
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpened(opened === entry.id ? null : entry.id)}
                  >
                    {opened === entry.id ? 'Hide report' : 'Show report'}
                  </Button>
                }
              />
              {opened === entry.id ? (
                <div data-demo="import-report">
                  <DashboardImportReport entry={entry} />
                </div>
              ) : null}
            </div>
          ))}
        </SettingsSection>
      ) : null}
    </div>
  )
}
