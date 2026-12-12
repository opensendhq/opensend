import { DashboardDesignInspectorRow } from '@/components/dashboard/dashboard-design-inspector-row'
import {
  DASHBOARD_DESIGN_DEFAULT_LABEL,
  DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS,
  DASHBOARD_DESIGN_LABEL_WEIGHT,
  DASHBOARD_DESIGN_UNSET,
  DASHBOARD_DESIGN_WEIGHT_ALIASES,
  DASHBOARD_DESIGN_WEIGHTS,
} from '@/constants/dashboard-design-panels-inspector'
import { designStyleText } from '@/lib/dashboard-design-style'
import type { DashboardDesignStyleRowProps } from '@/types/interfaces/dashboard-design-panels'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'

export function DashboardDesignTypographyWeightRow({ style, onStyle }: DashboardDesignStyleRowProps) {
  const weight = designStyleText(style, 'fontWeight')?.toLowerCase()
  const value = weight ? (DASHBOARD_DESIGN_WEIGHT_ALIASES[weight] ?? weight) : DASHBOARD_DESIGN_UNSET

  return (
    <DashboardDesignInspectorRow label={DASHBOARD_DESIGN_LABEL_WEIGHT()}>
      <Select
        value={value}
        onValueChange={(next) =>
          onStyle({ fontWeight: next === DASHBOARD_DESIGN_UNSET ? undefined : next })
        }
      >
        <SelectTrigger
          size="sm"
          aria-label={DASHBOARD_DESIGN_LABEL_WEIGHT()}
          className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={DASHBOARD_DESIGN_UNSET}>{DASHBOARD_DESIGN_DEFAULT_LABEL()}</SelectItem>
          {DASHBOARD_DESIGN_WEIGHTS().map((option) => (
            <SelectItem key={option.value} value={option.value}>
              <span className="tabular-nums">{option.value}</span>
              <span className="text-muted-foreground ml-2">{option.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </DashboardDesignInspectorRow>
  )
}
