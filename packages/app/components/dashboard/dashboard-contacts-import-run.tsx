import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_CONTACTS_IMPORT_ADDED,
  DASHBOARD_CONTACTS_IMPORT_ADDRESS_COLUMN,
  DASHBOARD_CONTACTS_IMPORT_AUDIENCE,
  DASHBOARD_CONTACTS_IMPORT_CANCEL,
  DASHBOARD_CONTACTS_IMPORT_CLOSE,
  DASHBOARD_CONTACTS_IMPORT_DONE_NOTE,
  DASHBOARD_CONTACTS_IMPORT_FOUND,
  DASHBOARD_CONTACTS_IMPORT_IGNORED_COLUMNS,
  DASHBOARD_CONTACTS_IMPORT_JOINED,
  DASHBOARD_CONTACTS_IMPORT_KNOWN,
  DASHBOARD_CONTACTS_IMPORT_NAME_COLUMNS,
  DASHBOARD_CONTACTS_IMPORT_NO_AUDIENCE,
  DASHBOARD_CONTACTS_IMPORT_NONE,
  DASHBOARD_CONTACTS_IMPORT_PHASES,
  DASHBOARD_CONTACTS_IMPORT_PROGRESS_LABEL,
  DASHBOARD_CONTACTS_IMPORT_PROPERTY_COLUMNS,
  DASHBOARD_CONTACTS_IMPORT_REFUSED,
  DASHBOARD_CONTACTS_IMPORT_REFUSED_COLUMNS,
  DASHBOARD_CONTACTS_IMPORT_REFUSED_FILE,
  DASHBOARD_CONTACTS_IMPORT_REVIEW_NOTE,
  DASHBOARD_CONTACTS_IMPORT_RUNNING_NOTE,
  DASHBOARD_CONTACTS_IMPORT_SAVE_REFUSED,
  DASHBOARD_CONTACTS_IMPORT_SKIPPED_ROWS,
  DASHBOARD_CONTACTS_IMPORT_STOP,
  DASHBOARD_CONTACTS_IMPORT_TITLE,
  dashboardContactsImportProgress,
  dashboardContactsImportStart,
} from '@/constants/dashboard-contacts-import'
import { dashboardExportFile } from '@/lib/dashboard-export'
import type { DashboardContactsImportRunProps } from '@/types/interfaces/dashboard-contacts-import'
import { DownloadSimple, WarningCircle } from '@phosphor-icons/react'
import { AnimatedNumber } from '@repo/ui/components/animated-number'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog'
import { Notice } from '@repo/ui/components/notice'
import { Progress } from '@repo/ui/components/progress'
import { PropertyList } from '@repo/ui/components/property-list'
import { STATUS_TONES } from '@repo/ui/constants/ui'
import { saveCsv } from '@repo/ui/lib/csv'

export function DashboardContactsImportRun({
  job,
  importer,
  onClose,
}: DashboardContactsImportRunProps) {
  const { state } = importer
  const plan = job?.plan
  const total = plan?.drafts.length ?? 0
  const idle = state.phase === DASHBOARD_CONTACTS_IMPORT_PHASES.IDLE
  const running = state.phase === DASHBOARD_CONTACTS_IMPORT_PHASES.RUNNING
  const listed = (values: string[]) =>
    values.length > 0 ? values.join(', ') : DASHBOARD_CONTACTS_IMPORT_NONE()

  const start = () => {
    if (!job || !idle || total === 0) return
    void importer.run(job)
  }

  return (
    <Dialog
      open={Boolean(job)}
      onOpenChange={(next) => {
        if (next || running) return
        onClose()
      }}
    >
      <DialogContent
        frameTitle={DASHBOARD_CONTACTS_IMPORT_TITLE()}
        onFormSubmit={start}
        frameActions={
          idle ? (
            <>
              <Button type="button" variant="ghost" onClick={onClose}>
                {DASHBOARD_CONTACTS_IMPORT_CANCEL()}
              </Button>
              <Button type="submit" defaultAction disabled={total === 0}>
                {dashboardContactsImportStart(total)}
              </Button>
            </>
          ) : running ? (
            <Button type="button" variant="outline" onClick={importer.stop}>
              {DASHBOARD_CONTACTS_IMPORT_STOP()}
            </Button>
          ) : (
            <>
              {state.refused.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    saveCsv(
                      dashboardExportFile(DASHBOARD_CONTACTS_IMPORT_REFUSED_FILE, new Date()),
                      DASHBOARD_CONTACTS_IMPORT_REFUSED_COLUMNS,
                      state.refused.map((entry) => ({ ...entry })),
                    )
                  }
                >
                  <DownloadSimple />
                  {DASHBOARD_CONTACTS_IMPORT_SAVE_REFUSED()}
                </Button>
              ) : null}
              <Button type="button" defaultAction onClick={onClose}>
                {DASHBOARD_CONTACTS_IMPORT_CLOSE()}
              </Button>
            </>
          )
        }
      >
        <DialogHeader>
          <DialogTitle>{DASHBOARD_CONTACTS_IMPORT_TITLE()}</DialogTitle>
          <DialogDescription>
            {idle
              ? DASHBOARD_CONTACTS_IMPORT_REVIEW_NOTE()
              : running
                ? DASHBOARD_CONTACTS_IMPORT_RUNNING_NOTE()
                : DASHBOARD_CONTACTS_IMPORT_DONE_NOTE()}
          </DialogDescription>
        </DialogHeader>
        {plan && idle ? (
          <PropertyList
            columns={2}
            items={[
              {
                id: 'found',
                label: DASHBOARD_CONTACTS_IMPORT_FOUND(),
                value: total.toLocaleString(getLocale()),
              },
              {
                id: 'audience',
                label: DASHBOARD_CONTACTS_IMPORT_AUDIENCE(),
                value: job?.audienceName ?? DASHBOARD_CONTACTS_IMPORT_NO_AUDIENCE(),
              },
              {
                id: 'address',
                label: DASHBOARD_CONTACTS_IMPORT_ADDRESS_COLUMN(),
                value: plan.email?.header ?? DASHBOARD_CONTACTS_IMPORT_NONE(),
              },
              {
                id: 'names',
                label: DASHBOARD_CONTACTS_IMPORT_NAME_COLUMNS(),
                value: listed(plan.names.map((column) => column.header)),
              },
              {
                id: 'properties',
                label: DASHBOARD_CONTACTS_IMPORT_PROPERTY_COLUMNS(),
                value: listed(plan.properties.map((property) => property.key)),
              },
              {
                id: 'ignored',
                label: DASHBOARD_CONTACTS_IMPORT_IGNORED_COLUMNS(),
                value: listed(plan.ignored),
              },
              {
                id: 'skipped',
                label: DASHBOARD_CONTACTS_IMPORT_SKIPPED_ROWS(),
                value: plan.skipped.length.toLocaleString(getLocale()),
              },
            ]}
          />
        ) : null}
        {plan && !idle ? (
          <div className="grid gap-5">
            <div className="grid gap-2">
              <Progress
                aria-label={DASHBOARD_CONTACTS_IMPORT_PROGRESS_LABEL()}
                value={total === 0 ? 0 : (state.done / total) * 100}
              />
              <p className="text-muted-foreground text-sm tabular-nums">
                <AnimatedNumber value={dashboardContactsImportProgress(state.done, total)} />
              </p>
            </div>
            {state.halted ? (
              <Notice tone={STATUS_TONES.WARN} icon={WarningCircle} className="animate-none">
                {state.halted}
              </Notice>
            ) : null}
            <PropertyList
              columns={2}
              items={[
                {
                  id: 'added',
                  label: DASHBOARD_CONTACTS_IMPORT_ADDED(),
                  value: state.added.toLocaleString(getLocale()),
                  counted: true,
                },
                job?.audienceId
                  ? {
                      id: 'joined',
                      label: DASHBOARD_CONTACTS_IMPORT_JOINED(),
                      value: state.joined.toLocaleString(getLocale()),
                      counted: true,
                    }
                  : {
                      id: 'known',
                      label: DASHBOARD_CONTACTS_IMPORT_KNOWN(),
                      value: state.known.toLocaleString(getLocale()),
                      counted: true,
                    },
                {
                  id: 'refused',
                  label: DASHBOARD_CONTACTS_IMPORT_REFUSED(),
                  value: state.refused.length.toLocaleString(getLocale()),
                  counted: true,
                },
              ]}
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
