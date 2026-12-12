import { DashboardDesignCodeNote } from '@/components/dashboard/dashboard-design-code-note'
import { DashboardDesignVariableMenu } from '@/components/dashboard/dashboard-design-variable-menu'
import {
  DASHBOARD_DESIGN_CODE_APPLY,
  DASHBOARD_DESIGN_CODE_CANCEL,
  DASHBOARD_DESIGN_CODE_DIALOG_CLASS,
  DASHBOARD_DESIGN_CODE_PANE_BAR_CLASS,
  DASHBOARD_DESIGN_CODE_PANE_CLASS,
  DASHBOARD_DESIGN_CODE_PANES_CLASS,
  DASHBOARD_DESIGN_CODE_PREVIEW,
  DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY,
  DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY_HINT,
} from '@/constants/dashboard-design-code'
import { DASHBOARD_DESIGN_VARIABLES } from '@/constants/dashboard-design-panels-inspector'
import { designCodeFault } from '@/lib/dashboard-design-code'
import { designSlotOf, designTextWithSlot } from '@/lib/dashboard-design-inspector'
import type { DashboardDesignCodeDialogProps } from '@/types/interfaces/dashboard-design-panels'
import { Eye } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { CodeEditor } from '@repo/ui/components/code-editor'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
} from '@repo/ui/components/dialog'
import { EmailBodyFrame } from '@repo/ui/components/email-body-frame'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { ScrollFade } from '@repo/ui/components/scroll-fade'
import { EMPTY_SLOT_SIZES } from '@repo/ui/constants/ui'
import { useResetOnOpen } from '@repo/ui/hooks/use-reset-on-open'
import { cn } from '@repo/ui/lib/utils'
import { useRef, useState } from 'react'

export function DashboardDesignCodeDialog({
  open,
  onOpenChange,
  title,
  description,
  label,
  language,
  value,
  max,
  variables = [],
  problem,
  preview,
  onApply,
}: DashboardDesignCodeDialogProps) {
  const [draft, setDraft] = useState(value)
  const area = useRef<HTMLTextAreaElement>(null)
  const fault = designCodeFault(draft, max, problem)
  const shown = preview(draft)

  useResetOnOpen(open, () => setDraft(value))

  const apply = () => {
    if (fault) return
    if (draft !== value) onApply(draft)
    onOpenChange(false)
  }

  const insert = (name: string) => {
    const element = area.current
    const from = element?.selectionStart ?? draft.length
    const to = element?.selectionEnd ?? from
    setDraft(designTextWithSlot(draft, name, from, to))
    const caret = from + designSlotOf(name).length
    requestAnimationFrame(() => {
      element?.focus()
      element?.setSelectionRange(caret, caret)
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        frameHeading={title}
        className={DASHBOARD_DESIGN_CODE_DIALOG_CLASS}
        onFormSubmit={apply}
        frameActions={
          <>
            <DashboardDesignCodeNote
              text={draft}
              max={max}
              fault={fault}
              className="mr-auto min-w-0 text-caption"
            />
            <DialogClose asChild>
              <Button type="button" variant="ghost">
                {DASHBOARD_DESIGN_CODE_CANCEL()}
              </Button>
            </DialogClose>
            <Button type="submit" defaultAction disabled={fault !== null}>
              {DASHBOARD_DESIGN_CODE_APPLY()}
            </Button>
          </>
        }
      >
        <DialogDescription className="shrink-0 border-b px-5 pb-3 pt-1 text-caption">
          {description}
        </DialogDescription>
        <div className={DASHBOARD_DESIGN_CODE_PANES_CLASS}>
          <div className={cn(DASHBOARD_DESIGN_CODE_PANE_CLASS, 'border-b md:border-b-0 md:border-r')}>
            <div className={DASHBOARD_DESIGN_CODE_PANE_BAR_CLASS}>
              {label}
              <DashboardDesignVariableMenu
                variables={variables}
                label={DASHBOARD_DESIGN_VARIABLES()}
                onPick={insert}
              />
            </div>
            <CodeEditor
              textareaRef={area}
              value={draft}
              onValueChange={setDraft}
              language={language}
              label={label}
              className="bg-card min-h-0 flex-1"
            />
          </div>
          <div className={DASHBOARD_DESIGN_CODE_PANE_CLASS}>
            <div className={DASHBOARD_DESIGN_CODE_PANE_BAR_CLASS}>{DASHBOARD_DESIGN_CODE_PREVIEW()}</div>
            <ScrollFade className="flex-1">
              {shown === null ? (
                <EmptySlot
                  size={EMPTY_SLOT_SIZES.COMPACT}
                  icon={Eye}
                  title={DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY()}
                  description={DASHBOARD_DESIGN_CODE_PREVIEW_EMPTY_HINT()}
                  className="h-full"
                />
              ) : (
                <EmailBodyFrame html={shown} title={DASHBOARD_DESIGN_CODE_PREVIEW()} />
              )}
            </ScrollFade>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
