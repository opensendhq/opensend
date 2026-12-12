import { DashboardDesignVariableMenu } from '@/components/dashboard/dashboard-design-variable-menu'
import {
  DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS,
  DASHBOARD_DESIGN_INSPECTOR_TEXTAREA_CLASS,
  DASHBOARD_DESIGN_VARIABLES,
  DASHBOARD_DESIGN_VARIABLES_HINT,
} from '@/constants/dashboard-design-panels-inspector'
import { designSlotOf, designTextWithSlot } from '@/lib/dashboard-design-inspector'
import type { DashboardDesignInspectorTextProps } from '@/types/interfaces/dashboard-design-panels'
import { Textarea } from '@repo/ui/components/textarea'
import { useId, useRef } from 'react'
import { DASHBOARD_BLOCK_TEXT_PLACEHOLDER } from '@/constants/dashboard-placeholders'

export function DashboardDesignInspectorText({
  value,
  label,
  hint,
  rows,
  max,
  variables,
  onText,
}: DashboardDesignInspectorTextProps) {
  const area = useRef<HTMLTextAreaElement>(null)
  const id = useId()

  const insert = (name: string) => {
    const element = area.current
    const from = element?.selectionStart ?? value.length
    const to = element?.selectionEnd ?? from
    onText(designTextWithSlot(value, name, from, to).slice(0, max))
    const caret = from + designSlotOf(name).length
    requestAnimationFrame(() => {
      element?.focus()
      element?.setSelectionRange(caret, caret)
    })
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <label htmlFor={id} className={DASHBOARD_DESIGN_INSPECTOR_LABEL_CLASS}>
          {label}
        </label>
        <DashboardDesignVariableMenu
          variables={variables}
          label={DASHBOARD_DESIGN_VARIABLES()}
          onPick={insert}
        />
      </div>
      <Textarea
        placeholder={DASHBOARD_BLOCK_TEXT_PLACEHOLDER()}
        ref={area}
        id={id}
        value={value}
        rows={rows}
        maxLength={max}
        onChange={(event) => onText(event.target.value)}
        className={DASHBOARD_DESIGN_INSPECTOR_TEXTAREA_CLASS}
      />
      <span className={DASHBOARD_DESIGN_INSPECTOR_NOTE_CLASS}>
        {hint ?? DASHBOARD_DESIGN_VARIABLES_HINT()}
      </span>
    </div>
  )
}
