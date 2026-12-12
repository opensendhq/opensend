import { DashboardDesignCodeDialog } from '@/components/dashboard/dashboard-design-code-dialog'
import { DashboardDesignCodeNote } from '@/components/dashboard/dashboard-design-code-note'
import { DashboardDesignVariableMenu } from '@/components/dashboard/dashboard-design-variable-menu'
import {
  DASHBOARD_DESIGN_CODE_EDITOR_CLASS,
  DASHBOARD_DESIGN_CODE_EXPAND,
} from '@/constants/dashboard-design-code'
import {
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_VARIABLES,
} from '@/constants/dashboard-design-panels-inspector'
import { designCodeFault } from '@/lib/dashboard-design-code'
import { designSlotOf, designTextWithSlot } from '@/lib/dashboard-design-inspector'
import type { DashboardDesignCodeFieldProps } from '@/types/interfaces/dashboard-design-panels'
import { ArrowsOutSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { CodeEditor } from '@repo/ui/components/code-editor'
import { Hint } from '@repo/ui/components/hint'
import { useFieldDraft } from '@repo/ui/hooks/use-field-draft'
import { useRef, useState } from 'react'

export function DashboardDesignCodeField({
  value,
  label,
  language,
  max,
  hint,
  dialogTitle,
  dialogDescription,
  variables = [],
  problem,
  preview,
  onText,
}: DashboardDesignCodeFieldProps) {
  const [open, setOpen] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const { text, setDraft, markFocused, markBlurred } = useFieldDraft(value)
  const fault = designCodeFault(text, max, problem)

  const type = (next: string) => {
    setDraft(next)
    if (!designCodeFault(next, max, problem)) onText(next)
  }

  const insert = (name: string) => {
    const element = area.current
    const from = element?.selectionStart ?? text.length
    const to = element?.selectionEnd ?? from
    type(designTextWithSlot(text, name, from, to))
    const caret = from + designSlotOf(name).length
    requestAnimationFrame(() => {
      element?.focus()
      element?.setSelectionRange(caret, caret)
    })
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-6 items-center justify-between gap-1">
        <span className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>{label}</span>
        <span className="flex items-center gap-0.5">
          <DashboardDesignVariableMenu
            variables={variables}
            label={DASHBOARD_DESIGN_VARIABLES()}
            onPick={insert}
          />
          <Hint label={DASHBOARD_DESIGN_CODE_EXPAND()}>
            <Button
              type="button"
              variant="quiet"
              size="iconTiny"
              aria-label={DASHBOARD_DESIGN_CODE_EXPAND()}
              onClick={() => setOpen(true)}
            >
              <ArrowsOutSimple />
            </Button>
          </Hint>
        </span>
      </div>
      <CodeEditor
        textareaRef={area}
        value={text}
        onValueChange={type}
        language={language}
        label={label}
        onFocus={markFocused}
        onBlur={() => {
          markBlurred()
          if (!fault) setDraft(null)
        }}
        className={DASHBOARD_DESIGN_CODE_EDITOR_CLASS}
      />
      <DashboardDesignCodeNote text={text} max={max} fault={fault} hint={hint} />
      <DashboardDesignCodeDialog
        open={open}
        onOpenChange={setOpen}
        title={dialogTitle}
        description={dialogDescription}
        label={label}
        language={language}
        value={text}
        max={max}
        variables={variables}
        problem={problem}
        preview={preview}
        onApply={type}
      />
    </div>
  )
}
