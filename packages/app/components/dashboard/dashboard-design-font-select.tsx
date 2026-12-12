import {
  DASHBOARD_DESIGN_DEFAULT_LABEL,
  DASHBOARD_DESIGN_FONT_NOTE,
  DASHBOARD_DESIGN_FONT_STACKS,
  DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS,
  DASHBOARD_DESIGN_LABEL_FONT,
  DASHBOARD_DESIGN_UNSET,
} from '@/constants/dashboard-design-panels-inspector'
import { DASHBOARD_DESIGN_FONT_GROUP } from '@/constants/dashboard-design'
import { DashboardDesignFontsContext, designFontFamilies } from '@/lib/dashboard-design-fonts'
import type { DashboardDesignFontSelectProps } from '@/types/interfaces/dashboard-design-panels'
import { use } from 'react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'

export function DashboardDesignFontSelect({ value, onChange }: DashboardDesignFontSelectProps) {
  const families = designFontFamilies(use(DashboardDesignFontsContext))
  const custom =
    value &&
    !DASHBOARD_DESIGN_FONT_STACKS().some((stack) => stack.value === value) &&
    !families.includes(value)
      ? value
      : null

  return (
    <Select
      value={value ?? DASHBOARD_DESIGN_UNSET}
      onValueChange={(next) => onChange(next === DASHBOARD_DESIGN_UNSET ? undefined : next)}
    >
      <SelectTrigger
        size="sm"
        aria-label={DASHBOARD_DESIGN_LABEL_FONT()}
        className={DASHBOARD_DESIGN_INSPECTOR_SELECT_CLASS}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={DASHBOARD_DESIGN_UNSET}>{DASHBOARD_DESIGN_DEFAULT_LABEL()}</SelectItem>
        {custom ? <SelectItem value={custom}>{custom}</SelectItem> : null}
        {families.length > 0 ? (
          <SelectGroup>
            <SelectLabel className="text-muted-foreground max-w-56 text-[11px] font-normal leading-snug">
              {DASHBOARD_DESIGN_FONT_GROUP()}
            </SelectLabel>
            {families.map((family) => (
              <SelectItem key={family} value={family}>
                {family}
              </SelectItem>
            ))}
          </SelectGroup>
        ) : null}
        <SelectGroup>
          <SelectLabel className="text-muted-foreground max-w-56 text-[11px] font-normal leading-snug">
            {DASHBOARD_DESIGN_FONT_NOTE()}
          </SelectLabel>
          {DASHBOARD_DESIGN_FONT_STACKS().map((stack) => (
            <SelectItem key={stack.value} value={stack.value}>
              <span style={{ fontFamily: stack.value }}>{stack.label}</span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
