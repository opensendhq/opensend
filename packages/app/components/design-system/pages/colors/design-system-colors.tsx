import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DesignSystemSwatchRow } from '@/components/design-system/design-system-swatch-row'
import {
  DESIGN_SYSTEM_CHART_COLORS,
  DESIGN_SYSTEM_GRAY_ALPHA_SCALE,
  DESIGN_SYSTEM_GRAY_SCALE,
  DESIGN_SYSTEM_SEMANTIC_COLORS,
  DESIGN_SYSTEM_STATUS_COLORS,
} from '@/constants/design-system'
import { cn } from '@repo/ui/lib/utils'

export function DesignSystemColors() {
  return (
    <>
      <DesignSystemSwatchRow group={DESIGN_SYSTEM_GRAY_SCALE} />
      <DesignSystemSwatchRow group={DESIGN_SYSTEM_GRAY_ALPHA_SCALE} />
      <DesignSystemSwatchRow group={DESIGN_SYSTEM_SEMANTIC_COLORS} />
      <DesignSystemExample
        title="Status"
        note="bg-{status}-surface text-{status}-text border-{status}-border"
        bodyClassName="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {DESIGN_SYSTEM_STATUS_COLORS.map((status) => (
          <div key={status.name} className={cn('rounded-lg border p-4', status.surfaceClass)}>
            <div className="flex items-center gap-2">
              <span aria-hidden className={cn('size-2 rounded-full', status.dotClass)} />
              <span className="text-sm font-medium">{status.name}</span>
            </div>
            <p className="mt-1.5 text-support leading-4 opacity-80">{status.usage}</p>
          </div>
        ))}
      </DesignSystemExample>
      <DesignSystemSwatchRow group={DESIGN_SYSTEM_CHART_COLORS} />
    </>
  )
}
