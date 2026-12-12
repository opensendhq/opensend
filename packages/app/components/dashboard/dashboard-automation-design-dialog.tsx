import { DashboardDesignEditor } from '@/components/dashboard/dashboard-design-editor'
import {
  DASHBOARD_EDITOR_BUILT_IN_SLOTS,
  DASHBOARD_EDITOR_DESIGN_DIALOG_CLASS,
  DASHBOARD_EDITOR_DESIGN_TAB_ITEMS,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_DESIGN_DESCRIPTION,
  DASHBOARD_EDITOR_DESIGN_DONE,
  DASHBOARD_EDITOR_DESIGN_NO_SUBJECT,
  DASHBOARD_EDITOR_DESIGN_PREVIEW,
  DASHBOARD_EDITOR_DESIGN_SAVING,
  DASHBOARD_EDITOR_DESIGN_SUBJECT,
  DASHBOARD_EDITOR_DESIGN_TABS_LABEL,
  DASHBOARD_EDITOR_DESIGN_TITLE,
  DASHBOARD_EDITOR_DESIGN_VARIABLES,
} from '@/constants/dashboard-automation-editor-copy'
import { useDashboardDesignEditor } from '@/hooks/use-dashboard-design-editor'
import { editorTextOf } from '@/lib/dashboard-automation-editor-values'
import type { DashboardAutomationDesignDialogProps } from '@/types/interfaces/dashboard-automation-editor'
import { DASHBOARD_PROPERTIES_MAX } from '@repo/api/constants/dashboard-people'
import { useDashboard } from '@repo/client/providers/dashboard-provider'
import { Button } from '@repo/ui/components/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
} from '@repo/ui/components/dialog'
import { EmailPreview } from '@repo/ui/components/email-preview'
import { useQuery } from '@tanstack/react-query'
import { useLatestCallback } from '@repo/ui/hooks/use-latest-callback'
import { useMemo } from 'react'

export function DashboardAutomationDesignDialog({
  open,
  onOpenChange,
  design,
  values,
  onPatch,
}: DashboardAutomationDesignDialogProps) {
  const editorDesignTabItems = useMemo(() => DASHBOARD_EDITOR_DESIGN_TAB_ITEMS(), [])
  const api = useDashboard()
  const read = useLatestCallback(() => design)
  const editor = useDashboardDesignEditor({
    design,
    read,
    write: (next) => onPatch({ design: next }),
  })
  const properties = useQuery(
    api.contactProperties.list.queryOptions({ limit: DASHBOARD_PROPERTIES_MAX }, { enabled: open }),
  )
  const variables = useMemo(
    () => [
      ...new Set([
        ...DASHBOARD_EDITOR_BUILT_IN_SLOTS,
        ...(properties.data?.data ?? []).map((property) => property.key),
      ]),
    ],
    [properties.data],
  )
  const subject = editorTextOf(values.subject)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameHeading={DASHBOARD_EDITOR_DESIGN_TITLE()}
        className={DASHBOARD_EDITOR_DESIGN_DIALOG_CLASS}
        frameActions={
          <DialogClose asChild>
            <Button type="button">{DASHBOARD_EDITOR_DESIGN_DONE()}</Button>
          </DialogClose>
        }
      >
        <DialogDescription className="sr-only">{DASHBOARD_EDITOR_DESIGN_DESCRIPTION()}</DialogDescription>
        <div className="flex min-h-0 flex-1 flex-col">
          <DashboardDesignEditor
            tabs={editorDesignTabItems}
            tabsLabel={DASHBOARD_EDITOR_DESIGN_TABS_LABEL()}
            design={design}
            editor={editor}
            subject={subject}
            subjectPlaceholder={DASHBOARD_EDITOR_DESIGN_SUBJECT()}
            onSubject={(next) => onPatch({ subject: next === '' ? undefined : next })}
            variables={variables}
            variablesHeading={DASHBOARD_EDITOR_DESIGN_VARIABLES()}
            onSubmit={() => onOpenChange(false)}
            preview={
              <EmailPreview
                className="flex-1"
                title={DASHBOARD_EDITOR_DESIGN_PREVIEW()}
                subject={subject}
                from={editorTextOf(values.from)}
                html={editorTextOf(values.html)}
                text={editorTextOf(values.text)}
                subjectFallback={DASHBOARD_EDITOR_DESIGN_NO_SUBJECT()}
                emptyLabel={DASHBOARD_EDITOR_DESIGN_SAVING()}
              />
            }
            settings={null}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
