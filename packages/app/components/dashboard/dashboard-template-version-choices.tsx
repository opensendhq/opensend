import { DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS } from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_TEMPLATE_VERSION_LIVE,
  DASHBOARD_TEMPLATE_VERSIONS_ITEMS_CLASS,
  DASHBOARD_TEMPLATE_VERSIONS_LABEL,
  templateVersionLabel,
} from '@/constants/dashboard-studio'
import type { DashboardTemplateVersionChoicesProps } from '@/types/interfaces/dashboard-studio'
import { Badge } from '@repo/ui/components/badge'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'

export function DashboardTemplateVersionChoices({
  rows,
  value,
  onPick,
}: DashboardTemplateVersionChoicesProps) {
  return (
    <RadioGroup
      value={String(value)}
      aria-label={DASHBOARD_TEMPLATE_VERSIONS_LABEL()}
      className={DASHBOARD_TEMPLATE_VERSIONS_ITEMS_CLASS}
      data-demo="template-versions"
      onValueChange={(next) => onPick(Number(next))}
    >
      {rows.map((row) => (
        <label key={row.version} className={DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS}>
          <RadioGroupItem value={String(row.version)} className="mt-0.5" />
          <span className="min-w-0 flex-1">
            <span className="text-support flex items-center gap-2 font-medium">
              {templateVersionLabel(row.version)}
              {row.live ? (
                <Badge variant="success">{DASHBOARD_TEMPLATE_VERSION_LIVE()}</Badge>
              ) : null}
            </span>
            <span className="text-muted-foreground block text-xs">{row.published}</span>
          </span>
        </label>
      ))}
    </RadioGroup>
  )
}
