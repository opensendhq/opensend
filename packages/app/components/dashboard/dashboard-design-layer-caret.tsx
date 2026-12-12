import {
  DASHBOARD_DESIGN_LAYER_CARET_CLASS,
  DASHBOARD_DESIGN_LAYER_CARET_SPACER_CLASS,
  DASHBOARD_DESIGN_LAYER_COLLAPSE,
  DASHBOARD_DESIGN_LAYER_EXPAND,
} from '@/constants/dashboard-design-panels'
import type { DashboardDesignLayerCaretProps } from '@/types/interfaces/dashboard-design-panels'
import { CaretDown, CaretRight } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function DashboardDesignLayerCaret({ row, onToggle }: DashboardDesignLayerCaretProps) {
  return row.hasChildren ? (
    <Button
      type="button"
      variant="quiet"
      size="iconTiny"
      aria-label={row.open ? DASHBOARD_DESIGN_LAYER_COLLAPSE() : DASHBOARD_DESIGN_LAYER_EXPAND()}
      aria-expanded={row.open}
      className={DASHBOARD_DESIGN_LAYER_CARET_CLASS}
      onClick={onToggle}
    >
      {row.open ? <CaretDown aria-hidden weight="bold" /> : <CaretRight aria-hidden weight="bold" />}
    </Button>
  ) : (
    <span aria-hidden className={DASHBOARD_DESIGN_LAYER_CARET_SPACER_CLASS} />
  )
}
