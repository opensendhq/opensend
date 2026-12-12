import { DASHBOARD_EDITOR_EVENT_PICK } from '@/constants/dashboard-automation-editor-copy'
import { editorEventName } from '@/lib/dashboard-automation-editor'
import type { DashboardAutomationEventInputProps } from '@/types/interfaces/dashboard-automation-editor'
import { SearchSelect } from '@repo/ui/components/search-select'

export function DashboardAutomationEventInput({
  id,
  label,
  value,
  options,
  onChange,
}: DashboardAutomationEventInputProps) {
  return (
    <SearchSelect
      id={id}
      ariaLabel={label}
      value={value}
      options={options.map((option) => ({
        value: option.value,
        label: option.value,
        description: option.label,
      }))}
      placeholder={DASHBOARD_EDITOR_EVENT_PICK()}
      custom={{ normalize: editorEventName }}
      className="w-full min-w-0"
      onChange={onChange}
    />
  )
}
