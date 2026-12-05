import { DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_NOT_LOADED_DESCRIPTION,
  DASHBOARD_NOT_LOADED_TITLE,
} from '@/constants/dashboard-live'
import {
  DASHBOARD_STUDIO_NOTHING_WRITTEN,
  DASHBOARD_STUDIO_NO_SUBJECT,
  DASHBOARD_TEMPLATE_RESTORE,
  DASHBOARD_TEMPLATE_RESTORE_HINT,
  DASHBOARD_TEMPLATE_VERSIONS,
  DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_DESCRIPTION,
  DASHBOARD_TEMPLATE_VERSIONS_EMPTY_DETAIL,
  DASHBOARD_TEMPLATE_VERSIONS_EMPTY_TITLE,
  DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_LABEL,
  DASHBOARD_TEMPLATE_VERSIONS_LIMIT,
  DASHBOARD_TEMPLATE_VERSIONS_ITEMS_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_LIST_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_LOADING,
  DASHBOARD_TEMPLATE_VERSIONS_SHEET_CLASS,
  DASHBOARD_TEMPLATE_VERSION_LIVE,
  DASHBOARD_TEMPLATE_VERSION_PREVIEW,
  templateVersionLabel,
} from '@/constants/dashboard-studio'
import { dashboardMoment } from '@/lib/dashboard-format'
import { messageFilled } from '@/lib/dashboard-studio'
import type { DashboardTemplateVersionsProps } from '@/types/interfaces/dashboard-studio'
import { ClockCounterClockwise } from '@phosphor-icons/react'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Badge } from '@repo/ui/components/badge'
import { Button } from '@repo/ui/components/button'
import { EmailPreview } from '@repo/ui/components/email-preview'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { EscapeCloseButton } from '@repo/ui/components/escape-close-button'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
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

export function DashboardTemplateVersions({
  templateId,
  open,
  onOpenChange,
  busy,
  onRestore,
}: DashboardTemplateVersionsProps) {
  const api = useDashboard()
  const [picked, setPicked] = useState<number | null>(null)
  const versions = useQuery(
    api.templates.versions.queryOptions(
      { id: templateId, limit: DASHBOARD_TEMPLATE_VERSIONS_LIMIT },
      { enabled: open },
    ),
  )
  const rows = versions.data?.data ?? []
  const chosen = rows.find((row) => row.version === picked) ?? rows[0] ?? null
  const version = useQuery(
    api.templates.version.queryOptions(
      { id: templateId, version: chosen?.version ?? 1 },
      { enabled: open && chosen !== null },
    ),
  )
  const shown = chosen && version.data?.version === chosen.version ? version.data : null

  useResetOnOpen(open, () => setPicked(null))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className={DASHBOARD_TEMPLATE_VERSIONS_SHEET_CLASS}>
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b pl-4 pr-2">
          <SheetTitle className="min-w-0 truncate text-sm font-semibold">
            {DASHBOARD_TEMPLATE_VERSIONS}
          </SheetTitle>
          <SheetClose asChild>
            <EscapeCloseButton />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          {DASHBOARD_TEMPLATE_VERSIONS_DESCRIPTION}
        </SheetDescription>
        {versions.isError ? (
          <EmptySlot
            tone={TONE_VALUES.ERROR}
            title={DASHBOARD_NOT_LOADED_TITLE}
            description={DASHBOARD_NOT_LOADED_DESCRIPTION}
            action={retryAction(() => void versions.refetch())}
          />
        ) : versions.isPending ? (
          <div role="status" aria-label={DASHBOARD_TEMPLATE_VERSIONS_LOADING} className="p-4">
            <Skeleton className="h-40 w-full" />
          </div>
        ) : chosen === null ? (
          <EmptySlot
            size={EMPTY_SLOT_SIZES.COMPACT}
            title={DASHBOARD_TEMPLATE_VERSIONS_EMPTY_TITLE}
            description={DASHBOARD_TEMPLATE_VERSIONS_EMPTY_DETAIL}
          />
        ) : (
          <div className={DASHBOARD_TEMPLATE_VERSIONS_BODY_CLASS}>
            <ScrollFade className={DASHBOARD_TEMPLATE_VERSIONS_LIST_CLASS}>
              <RadioGroup
                value={String(chosen.version)}
                aria-label={DASHBOARD_TEMPLATE_VERSIONS_LABEL}
                className={DASHBOARD_TEMPLATE_VERSIONS_ITEMS_CLASS}
                onValueChange={(next) => setPicked(Number(next))}
              >
                {rows.map((row) => (
                  <label key={row.version} className={DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS}>
                    <RadioGroupItem value={String(row.version)} className="mt-0.5" />
                    <span className="min-w-0 flex-1">
                      <span className="text-support flex items-center gap-2 font-medium">
                        {templateVersionLabel(row.version)}
                        {row.live ? (
                          <Badge variant="success">{DASHBOARD_TEMPLATE_VERSION_LIVE}</Badge>
                        ) : null}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {dashboardMoment(row.publishedAt)}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
            </ScrollFade>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              {shown ? (
                <EmailPreview
                  className="flex-1"
                  title={DASHBOARD_TEMPLATE_VERSION_PREVIEW}
                  subject={messageFilled(shown.subject, shown.defaults, false)}
                  from={shown.from}
                  html={messageFilled(shown.html, shown.defaults, true)}
                  text={messageFilled(shown.text ?? '', shown.defaults, false)}
                  subjectFallback={DASHBOARD_STUDIO_NO_SUBJECT}
                  emptyLabel={DASHBOARD_STUDIO_NOTHING_WRITTEN}
                />
              ) : (
                <div className="flex-1 p-4">
                  <Skeleton className="h-40 w-full" />
                </div>
              )}
              <div className={DASHBOARD_TEMPLATE_VERSIONS_FOOT_CLASS}>
                <p className="text-muted-foreground text-caption min-w-0 flex-1 basis-52">
                  {DASHBOARD_TEMPLATE_RESTORE_HINT}
                </p>
                <Button
                  type="button"
                  size="sm"
                  data-demo="restore-template-version"
                  disabled={busy}
                  onClick={() => onRestore(chosen.version)}
                >
                  <ClockCounterClockwise />
                  {DASHBOARD_TEMPLATE_RESTORE}
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
