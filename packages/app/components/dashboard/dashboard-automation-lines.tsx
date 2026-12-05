import { DASHBOARD_EDITOR_LINES_ROWS } from '@/constants/dashboard-automation-editor'
import { editorLinesRecord, editorLinesText } from '@/lib/dashboard-automation-editor'
import type { DashboardAutomationLinesProps } from '@/types/interfaces/dashboard-automation-editor'
import { Textarea } from '@repo/ui/components/textarea'
import { useState } from 'react'

export function DashboardAutomationLines({
  id,
  label,
  value,
  typed,
  seeds,
  limit,
  placeholder,
  onChange,
}: DashboardAutomationLinesProps) {
  const [text, setText] = useState(() => editorLinesText(value, seeds))

  return (
    <Textarea
      id={id}
      aria-label={label}
      value={text}
      rows={DASHBOARD_EDITOR_LINES_ROWS}
      placeholder={placeholder}
      spellCheck={false}
      className="font-mono text-xs"
      onChange={(event) => {
        setText(event.target.value)
        onChange(editorLinesRecord(event.target.value, typed, limit))
      }}
    />
  )
}
