import { DashboardAutomationCanvas } from '@/components/dashboard/dashboard-automation-canvas'
import { DashboardAutomationVersionSteps } from '@/components/dashboard/dashboard-automation-version-steps'
import { DASHBOARD_EDITOR_VERSION_CANVAS_CLASS } from '@/constants/dashboard-automation-editor'
import { DashboardTemplateVersionChoices } from '@/components/dashboard/dashboard-template-version-choices'
import {
  DASHBOARD_EDITOR_RESTORE,
  DASHBOARD_EDITOR_RESTORE_HINT,
  DASHBOARD_EDITOR_VERSIONS_DESCRIPTION,
  DASHBOARD_EDITOR_VERSIONS_EMPTY_DETAIL,
  DASHBOARD_EDITOR_VERSIONS_EMPTY_TITLE,
  DASHBOARD_EDITOR_VERSIONS_LOADING,
  DASHBOARD_EDITOR_VERSIONS_TITLE,
  DASHBOARD_EDITOR_COMPARE_DRAFT,
  DASHBOARD_EDITOR_COMPARE_DRAFT_TEXT,
  DASHBOARD_EDITOR_COMPARE_DRAFT_WHERE,
  DASHBOARD_EDITOR_COMPARE_LABEL,
  DASHBOARD_EDITOR_VERSION_DIFFERENT,
  DASHBOARD_EDITOR_VERSION_FLOW,
  DASHBOARD_EDITOR_VERSION_ONLY_HERE,
  DASHBOARD_EDITOR_VERSION_SAME,
  DASHBOARD_EDITOR_VERSION_STARTS,
  DASHBOARD_EDITOR_VERSION_TIME_UNKNOWN,
  editorMatchesIt,
  editorOnlyIn,
  editorStartsIn,
  editorVersionText,
  editorVersionWhere,
  DASHBOARD_EDITOR_VERSION_TRIGGER_UNKNOWN,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import {
  DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_LIST_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_SHEET_CLASS,
} from '@/constants/dashboard-studio'
import { useDashboardAutomationLists } from '@/hooks/use-dashboard-automation-lists'
import { editorChangeMarksOf, editorChangesOf } from '@/lib/dashboard-automation-editor'
import { automationTriggerText } from '@/lib/dashboard-automation-text'
import { dashboardMoment } from '@/lib/dashboard-format'
import type { DashboardAutomationVersionsProps } from '@/types/interfaces/dashboard-automation-editor'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX } from '@repo/api/constants/dashboard-automations'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { PropertyList } from '@repo/ui/components/property-list'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { SearchSelect } from '@repo/ui/components/search-select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@repo/ui/components/sheet'
import { Skeleton } from '@repo/ui/components/skeleton'
import { EMPTY_SLOT_SIZES, TONE_VALUES } from '@repo/ui/constants/ui'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { retryAction } from '@repo/ui/lib/empty-slot'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

export function DashboardAutomationVersions({
  automationId,
  name,
  steps,
  trigger,
  open,
  onOpenChange,
  busy,
  onRestore,
}: DashboardAutomationVersionsProps) {
  const api = useDashboard()
  const [picked, setPicked] = useState<number | null>(null)
  const [against, setAgainst] = useState(DASHBOARD_EDITOR_COMPARE_DRAFT)
  const versions = useQuery(
    api.automations.versions.queryOptions(
      { id: automationId, limit: DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX },
      { enabled: open },
    ),
  )
  const rows = versions.data?.data ?? []
  const chosen = rows.find((row) => row.version === picked) ?? rows[0] ?? null
  const version = useQuery(
    api.automations.version.queryOptions(
      { id: automationId, version: chosen?.version ?? 1 },
      { enabled: open && chosen !== null },
    ),
  )
  const shown = chosen && version.data?.version === chosen.version ? version.data : null
  const comparing =
    against === DASHBOARD_EDITOR_COMPARE_DRAFT || Number(against) === chosen?.version
      ? null
      : Number(against)
  const other = useQuery(
    api.automations.version.queryOptions(
      { id: automationId, version: comparing ?? 1 },
      { enabled: open && comparing !== null },
    ),
  )
  const target =
    comparing === null
      ? { steps, trigger }
      : other.data?.version === comparing
        ? { steps: other.data.steps, trigger: other.data.trigger }
        : null
  const where =
    comparing === null ? DASHBOARD_EDITOR_COMPARE_DRAFT_WHERE() : editorVersionWhere(comparing)
  const lists = useDashboardAutomationLists(shown?.steps ?? [])
  const changes =
    shown && target ? editorChangesOf(shown.steps, shown.trigger, target.steps, target.trigger) : null
  const differs =
    changes !== null &&
    (changes.trigger || changes.added.length + changes.changed.length + changes.removed.length > 0)
  const groups = changes
    ? [
        { id: 'here', label: DASHBOARD_EDITOR_VERSION_ONLY_HERE(), steps: changes.removed },
        { id: 'there', label: editorOnlyIn(where), steps: changes.added },
        { id: 'different', label: DASHBOARD_EDITOR_VERSION_DIFFERENT(), steps: changes.changed },
      ].filter((group) => group.steps.length > 0)
    : []
  const compareOptions = [
    { value: DASHBOARD_EDITOR_COMPARE_DRAFT, label: DASHBOARD_EDITOR_COMPARE_DRAFT_TEXT() },
    ...rows
      .filter((row) => row.version !== chosen?.version)
      .map((row) => ({ value: String(row.version), label: editorVersionText(row.version) })),
  ]

  useResetOnOpen(open, () => {
    setPicked(null)
    setAgainst(DASHBOARD_EDITOR_COMPARE_DRAFT)
  })

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={DASHBOARD_TEMPLATE_VERSIONS_SHEET_CLASS}>
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b pl-4 pr-2">
          <SheetTitle className="min-w-0 truncate text-sm font-semibold">
            {DASHBOARD_EDITOR_VERSIONS_TITLE()}
          </SheetTitle>
          <SheetClose asChild>
            <EscapeCloseButton />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">{DASHBOARD_EDITOR_VERSIONS_DESCRIPTION()}</SheetDescription>
        {versions.isError && !versions.data ? (
          <EmptySlot
            tone={TONE_VALUES.ERROR}
            title={DASHBOARD_NOT_LOADED_TITLE()}
            description={DASHBOARD_NOT_LOADED_DESCRIPTION()}
            action={retryAction(() => void versions.refetch())}
          />
        ) : versions.isPending ? (
          <div role="status" aria-label={DASHBOARD_EDITOR_VERSIONS_LOADING()} className="p-4">
            <Skeleton className="h-40 w-full" />
          </div>
        ) : chosen === null ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.COMPACT}
            title={DASHBOARD_EDITOR_VERSIONS_EMPTY_TITLE()}
            description={DASHBOARD_EDITOR_VERSIONS_EMPTY_DETAIL()}
          />
        ) : (
          <div className={DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS}>
            <ScrollFade className={DASHBOARD_TEMPLATE_VERSIONS_LIST_CLASS}>
              <DashboardTemplateVersionChoices
                rows={rows.map((row) => ({
                  version: row.version,
                  published: row.publishedAt
                    ? dashboardMoment(row.publishedAt)
                    : DASHBOARD_EDITOR_VERSION_TIME_UNKNOWN(),
                  live: row.live,
                }))}
                value={chosen.version}
                onPick={setPicked}
              />
            </ScrollFade>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              {shown && changes && target ? (
                <ScrollFade className="flex flex-1 flex-col gap-4 p-4">
                  <PropertyList
                    columns={1}
                    items={[
                      {
                        id: 'trigger',
                        label: DASHBOARD_EDITOR_VERSION_STARTS(),
                        value: shown.trigger
                          ? automationTriggerText(shown.trigger)
                          : DASHBOARD_EDITOR_VERSION_TRIGGER_UNKNOWN(),
                      },
                      ...(changes.trigger && target.trigger
                        ? [
                            {
                              id: 'now',
                              label: editorStartsIn(where),
                              value: automationTriggerText(target.trigger),
                            },
                          ]
                        : []),
                    ]}
                  />
                  <div className={DASHBOARD_EDITOR_VERSION_CANVAS_CLASS}>
                    <DashboardAutomationCanvas
                      name={`${name}: ${DASHBOARD_EDITOR_VERSION_FLOW()}`}
                      draft={{ trigger: shown.trigger ?? trigger, steps: shown.steps }}
                      problems={[]}
                      stats={[]}
                      names={lists.names}
                      selection={null}
                      focusToken={shown.version}
                      dragKind={null}
                      readOnly
                      marks={editorChangeMarksOf(changes, where)}
                      triggerText={shown.trigger ? undefined : DASHBOARD_EDITOR_VERSION_TRIGGER_UNKNOWN()}
                      onSelect={() => undefined}
                      onInsert={() => undefined}
                    />
                  </div>
                  <section aria-label={DASHBOARD_EDITOR_COMPARE_LABEL()} className="grid gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-support font-medium">{DASHBOARD_EDITOR_COMPARE_LABEL()}</h3>
                      <SearchSelect
                        value={comparing === null ? DASHBOARD_EDITOR_COMPARE_DRAFT : String(comparing)}
                        options={compareOptions}
                        placeholder={DASHBOARD_EDITOR_COMPARE_LABEL()}
                        ariaLabel={DASHBOARD_EDITOR_COMPARE_LABEL()}
                        className="w-56"
                        onChange={setAgainst}
                      />
                    </div>
                    {differs ? (
                      groups.map((group) => (
                        <div key={group.id} className="grid gap-2">
                          <h4 className="text-muted-foreground text-caption">{group.label}</h4>
                          <DashboardAutomationVersionSteps steps={group.steps} label={group.label} />
                        </div>
                      ))
                    ) : (
                      <EmptySlot
                        size={EMPTY_SLOT_SIZES.COMPACT}
                        title={DASHBOARD_EDITOR_VERSION_SAME()}
                        description={editorMatchesIt(where)}
                      />
                    )}
                  </section>
                </ScrollFade>
              ) : (
                <div className="flex-1 p-4">
                  <Skeleton className="h-40 w-full" />
                </div>
              )}
              <div className={DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS}>
                <p className="text-muted-foreground text-caption min-w-0 flex-1 basis-52">
                  {DASHBOARD_EDITOR_RESTORE_HINT()}
                </p>
                <Button
                  type="button"
                  size="sm"
                  data-demo="restore-automation-version"
                  disabled={busy}
                  onClick={() => onRestore(chosen.version)}
                >
                  <ClockCounterClockwise />
                  {DASHBOARD_EDITOR_RESTORE()}
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
